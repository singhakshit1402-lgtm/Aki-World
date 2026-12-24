'use client';

import React, { useEffect, useState } from 'react';
import type { InAppDocumentPayload } from '@/lib/academicLive';
import {
  cacheDocumentOffline,
  getOfflineCachedDocKeys,
  normalizeDocCacheKey,
  resolveOfflineDocumentSource,
} from '@/lib/offlineMedia';

interface InAppDocumentModalProps {
  doc: InAppDocumentPayload | null;
  onClose: () => void;
}

export default function InAppDocumentModal({ doc, onClose }: InAppDocumentModalProps) {
  const [cloudOverride, setCloudOverride] = useState<boolean | null>(null);
  const [resolvedSrc, setResolvedSrc] = useState<string>('');
  const [isCachedOffline, setIsCachedOffline] = useState<boolean>(false);

  useEffect(() => {
    setCloudOverride(null);
    if (!doc) {
      setResolvedSrc('');
      setIsCachedOffline(false);
      return;
    }

    let cancelled = false;
    let createdBlobUrl: string | null = null;
    const key = normalizeDocCacheKey(doc.url);
    setIsCachedOffline(getOfflineCachedDocKeys().has(key));
    setResolvedSrc(doc.url);

    void resolveOfflineDocumentSource(doc.url).then((res) => {
      if (cancelled) {
        if (res.isBlobUrl && res.displayUrl.startsWith('blob:')) {
          URL.revokeObjectURL(res.displayUrl);
        }
        return;
      }
      if (res.isBlobUrl) createdBlobUrl = res.displayUrl;
      setResolvedSrc(res.displayUrl);
      setIsCachedOffline(res.isOfflineCached);
    });

    void cacheDocumentOffline(doc.url).then((ok) => {
      if (!cancelled && ok) {
        setIsCachedOffline(true);
      }
    });

    return () => {
      cancelled = true;
      if (createdBlobUrl && createdBlobUrl.startsWith('blob:')) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [doc]);

  if (!doc) return null;

  const isImageDoc = Boolean(doc.mimeType?.startsWith('image/'));
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
  const isPublicOrigin =
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    !/localhost|127\.0\.0\.1/.test(window.location.hostname);
  const absUrl =
    typeof window !== 'undefined' && !/^https?:/i.test(doc.url)
      ? new URL(doc.url, window.location.origin).toString()
      : doc.url;
  const defaultCloudForAndroid =
    typeof navigator !== 'undefined' && isOnline && isPublicOrigin && /Android/i.test(navigator.userAgent);
  const useCloudViewer =
    !isImageDoc &&
    isOnline &&
    !resolvedSrc.startsWith('blob:') &&
    isPublicOrigin &&
    (cloudOverride ?? defaultCloudForAndroid);

  const frameSrc = useCloudViewer
    ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(absUrl)}`
    : resolvedSrc || doc.url;

  return (
    <div
      data-testid="in-app-pdf-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`Viewing ${doc.title}`}
      className="fixed inset-0 z-[180] bg-black/95 backdrop-blur-xl flex flex-col w-full max-w-[100vw] overflow-hidden animate-in fade-in duration-150"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="flex-shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-3 bg-[#10121a] border-b border-white/15">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            data-testid="in-app-pdf-back-btn"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-extrabold text-white cursor-pointer flex items-center gap-1.5 flex-shrink-0"
          >
            <span>←</span>
            <span>Back</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-bold text-white truncate">{doc.title}</span>
              {isCachedOffline && (
                <span
                  data-testid="in-app-pdf-offline-badge"
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 flex-shrink-0"
                >
                  📴 Offline Ready
                </span>
              )}
            </div>
            <div className="text-[10px] font-mono text-slate-400 truncate">{doc.fileName}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {!isImageDoc && isPublicOrigin && isOnline && (
            <button
              type="button"
              onClick={() => setCloudOverride(!(cloudOverride ?? defaultCloudForAndroid))}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-sky-200 cursor-pointer"
              title="Switch between Cloud Viewer and Native Browser PDF"
            >
              {useCloudViewer ? '📱 Cloud' : '🖥️ Native'}
            </button>
          )}
          <a
            href={doc.downloadUrl || resolvedSrc || doc.url}
            download={doc.fileName}
            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold cursor-pointer flex items-center gap-1"
          >
            <span>⬇️</span>
            <span className="hidden sm:inline">Download</span>
          </a>
          <a
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white cursor-pointer"
            title="Open in external browser tab if needed"
          >
            ↗
          </a>
        </div>
      </div>

      <div className="flex-1 min-h-0 relative bg-zinc-950 flex flex-col">
        {isImageDoc ? (
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <img
              src={resolvedSrc || doc.url}
              alt={doc.title}
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
            />
          </div>
        ) : (
          <iframe
            key={frameSrc}
            src={frameSrc}
            title={doc.title}
            className="w-full flex-1 border-0 bg-white"
          />
        )}

        <div className="flex-shrink-0 px-3 py-2 bg-[#10121a] border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-slate-300">
          <span className="truncate">
            {isCachedOffline
              ? 'Saved for offline viewing • Swipe right or tap ← Back to stay inside ikA Hub.'
              : 'Swipe right or tap ← Back to return cleanly without closing ikA Hub.'}
          </span>
          <a
            href={doc.downloadUrl || resolvedSrc || doc.url}
            download={doc.fileName}
            className="text-emerald-300 font-bold underline flex-shrink-0"
          >
            Save File
          </a>
        </div>
      </div>
    </div>
  );
}
