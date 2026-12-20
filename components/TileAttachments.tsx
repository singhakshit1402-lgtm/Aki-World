'use client';

import React, { useState } from 'react';
import type { TileUploadItem } from '@/app/api/upload/route';
import { buildBossWhatsAppUrls, buildRandomBossPromoHookUrl, isAssignmentUpload } from '@/lib/academicLive';

interface TileAttachmentsProps {
  tileId: string;
  tileName?: string;
  uploads: TileUploadItem[];
  isBoss: boolean;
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
  userSection,
  includeAllPortalTiles = false,
  highlightedUploadId = null,
  onDelete,
  onOpenUploadModal,
}: TileAttachmentsProps) {
  const [selectedPreviewImage, setSelectedPreviewImage] = useState<TileUploadItem | null>(null);
  const [bossSectionFilter, setBossSectionFilter] = useState<'all' | 'CSE-2' | 'CSE-8'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const tileItems = uploads.filter((u) => {
    const matchesTile = includeAllPortalTiles
      ? u.tile !== 'personal_cards'
      : tileId === 'assignments'
      ? isAssignmentUpload(u)
      : u.tile === tileId || u.tile === 'all';

    if (!matchesTile) return false;

    if (isBoss) {
      if (bossSectionFilter === 'all') return true;
      if (bossSectionFilter === 'CSE-2') return u.targetSection === 'CSE-2' || u.targetSection === 'both' || !u.targetSection;
      if (bossSectionFilter === 'CSE-8') return u.targetSection === 'CSE-8' || u.targetSection === 'both' || !u.targetSection;
      return true;
    }

    // Student filtering
    if (!u.targetSection || u.targetSection === 'both') return true;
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

  // Safe new-tab opener: converts dataUrl to a blob objectURL first (100% resilient offline/serverless)
  const openFileInNewTab = (item: TileUploadItem, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (typeof window === 'undefined') return;

    const triggerSafeOpen = (url: string) => {
      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (!opened) {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    };

    // 1. Base64 Data URL -> Blob URL (Opens instantly in native browser PDF/Image viewer)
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
        triggerSafeOpen(blobUrl);
        return;
      } catch {
        // Fallback
      }
    }

    // 2. Direct public server/external URL (skip private Vercel Blob URLs directly — proxy them instead)
    const fallbackUrl = `/api/upload?fileId=${encodeURIComponent(item.id)}`;
    if (
      item.fileUrl &&
      !item.fileUrl.startsWith('data:') &&
      !item.fileUrl.includes('.private.blob.vercel-storage.com')
    ) {
      triggerSafeOpen(item.fileUrl);
      return;
    }

    // 3. Fallback server streaming endpoint (proxies Vercel Blob securely with Bearer token)
    triggerSafeOpen(fallbackUrl);
  };

  if (tileItems.length === 0 && !isBoss) {
    return null;
  }

  const latestTileItem = tileItems.find((u) => !u.id.startsWith('up-seed-')) || tileItems[0];
  const latestWaUrls = latestTileItem ? buildBossWhatsAppUrls(latestTileItem) : null;

  return (
    <div className="w-full space-y-3 pt-3">
      {/* Header bar */}
      <div className="flex items-center justify-between flex-wrap gap-2 px-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm opacity-90">📁</span>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            {tileName ? `${tileName}` : 'Shared Files & Documents'}
          </h4>
          <span className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-slate-100 border border-white/15 text-[10px] font-mono">
            {tileItems.length} {tileItems.length === 1 ? 'File' : 'Files'}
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
          {/* Boss Section Filter Switcher */}
          {isBoss && (
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 text-[10px] font-bold font-mono">
              <button
                type="button"
                onClick={() => setBossSectionFilter('all')}
                className={`px-2 py-0.5 rounded-lg transition ${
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
                className={`px-2 py-0.5 rounded-lg transition ${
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
                className={`px-2 py-0.5 rounded-lg transition ${
                  bossSectionFilter === 'CSE-8'
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                CSE-8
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

      {/* Grid of uploaded items */}
      {tileItems.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {tileItems.map((item) => {
            const isHighlighted = Boolean(highlightedUploadId && highlightedUploadId === item.id);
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
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider font-mono ${
                        item.targetSection === 'CSE-2'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : item.targetSection === 'CSE-8'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {item.targetSection === 'CSE-2'
                        ? '🔵 CSE-2'
                        : item.targetSection === 'CSE-8'
                        ? '🟣 CSE-8'
                        : '🌟 All Sections'}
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
                  onClick={(e) => {
                    e.stopPropagation();
                    const origin =
                      typeof window !== 'undefined' ? window.location.origin : 'https://ki-world.vercel.app';
                    const shareUrl = `${origin}/?open=shared&fileId=${encodeURIComponent(item.id)}`;
                    try {
                      void navigator.clipboard?.writeText(shareUrl);
                    } catch {}
                    setCopiedId(item.id);
                    window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
                  }}
                  title="Copy direct link to this file"
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-emerald-500/30 border border-white/10 hover:border-emerald-400/50 text-white text-xs font-semibold flex items-center justify-center cursor-pointer transition"
                >
                  <span>{copiedId === item.id ? '✓' : '🔗'}</span>
                </button>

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
          onClick={() => setSelectedPreviewImage(null)}
          className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 select-none cursor-zoom-out"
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
                <button
                  onClick={() => setSelectedPreviewImage(null)}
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
