'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { InAppDocumentPayload } from '@/lib/academicLive';
import { getDueStatusInfo } from '@/lib/assignmentMeta';
import {
  getOfflineCachedDocKeys,
  normalizeDocCacheKey,
  readDocumentBytesOfflineOrNetwork,
} from '@/lib/offlineMedia';

interface InAppDocumentModalProps {
  doc: InAppDocumentPayload | null;
  onClose: () => void;
}

interface PdfDocLike {
  numPages: number;
  getPage: (pageNum: number) => Promise<{
    getViewport: (opts: { scale: number }) => { width: number; height: number; scale: number };
    render: (params: {
      canvas: HTMLCanvasElement;
      canvasContext: CanvasRenderingContext2D;
      viewport: { width: number; height: number; scale: number };
    }) => { promise: Promise<void>; cancel?: () => void };
  }>;
  destroy?: () => Promise<void>;
}

function PdfCanvasPage({
  pdfDoc,
  pageNumber,
  containerWidth,
  zoom,
}: {
  pdfDoc: PdfDocLike;
  pageNumber: number;
  containerWidth: number;
  zoom: number;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isVisible, setIsVisible] = useState(pageNumber <= 2);
  const [aspectRatio, setAspectRatio] = useState<number>(1.414);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
        }
      },
      { rootMargin: '700px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let cancelled = false;
    let activeTask: { promise: Promise<void>; cancel?: () => void } | null = null;

    void pdfDoc.getPage(pageNumber).then((page) => {
      if (cancelled || !canvasRef.current) return;
      const baseVp = page.getViewport({ scale: 1 });
      if (baseVp.width > 0) {
        setAspectRatio(baseVp.height / baseVp.width);
      }
      const targetCssWidth = Math.max(260, Math.min(containerWidth - 16, 920)) * zoom;
      const scale = Math.max(0.5, targetCssWidth / Math.max(1, baseVp.width));
      const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
      const renderVp = page.getViewport({ scale: scale * dpr });

      const canvas = canvasRef.current;
      canvas.width = Math.floor(renderVp.width);
      canvas.height = Math.floor(renderVp.height);
      canvas.style.width = `${Math.floor(renderVp.width / dpr)}px`;
      canvas.style.height = `${Math.floor(renderVp.height / dpr)}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      activeTask = page.render({ canvas, canvasContext: ctx, viewport: renderVp });
      return activeTask.promise.then(() => {
        if (!cancelled) setRendered(true);
      }).catch((err) => {
        if (!cancelled) console.warn('PDF.js page render error:', err);
      });
    });

    return () => {
      cancelled = true;
      try {
        activeTask?.cancel?.();
      } catch {}
    };
  }, [pdfDoc, pageNumber, containerWidth, zoom, isVisible]);

  const estHeight = Math.round(Math.max(260, Math.min(containerWidth - 16, 920)) * zoom * aspectRatio);

  return (
    <div
      ref={wrapperRef}
      className="w-full flex flex-col items-center gap-1"
      style={{ minHeight: rendered ? undefined : `${estHeight}px` }}
    >
      <div className="relative rounded-xl overflow-hidden shadow-2xl border border-white/15 bg-white">
        <canvas
          ref={canvasRef}
          data-rendered={rendered ? 'true' : 'false'}
          className={rendered ? 'block max-w-full' : 'hidden'}
        />
        {!rendered && (
          <div
            style={{ width: `${Math.floor(Math.max(260, Math.min(containerWidth - 16, 920)) * zoom)}px`, height: `${estHeight}px` }}
            className="flex items-center justify-center bg-zinc-900 text-xs text-slate-400"
          >
            Rendering Page {pageNumber}...
          </div>
        )}
      </div>
      <span className="text-[10px] font-mono text-slate-500">Page {pageNumber} of {pdfDoc.numPages}</span>
    </div>
  );
}

export default function InAppDocumentModal({ doc, onClose }: InAppDocumentModalProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>('');
  const [isCachedOffline, setIsCachedOffline] = useState<boolean>(false);
  const [pdfDoc, setPdfDoc] = useState<PdfDocLike | null>(null);
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'loading' | 'canvas' | 'fallback' | 'error'>('idle');
  const [pdfErrorMsg, setPdfErrorMsg] = useState<string>('');
  const [zoom, setZoom] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(380);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const measure = () => {
      const w = scrollBoxRef.current?.clientWidth || window.innerWidth;
      if (w > 100) setContainerWidth(w);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [doc]);

  useEffect(() => {
    setZoom(1);
    setPdfErrorMsg('');
    if (!doc) {
      setResolvedSrc('');
      setIsCachedOffline(false);
      setPdfDoc(null);
      setPdfStatus('idle');
      return;
    }

    const isImg =
      Boolean(doc.mimeType?.startsWith('image/')) ||
      /\.(png|jpe?g|webp|gif)(\?|$)/i.test(doc.url);

    let cancelled = false;
    let createdBlobUrl: string | null = null;
    let loadedPdf: PdfDocLike | null = null;

    const key = normalizeDocCacheKey(doc.url);
    setIsCachedOffline(getOfflineCachedDocKeys().has(key));
    setResolvedSrc(doc.url);
    setPdfDoc(null);
    setPdfStatus(isImg ? 'idle' : 'loading');

    void (async () => {
      const res = await readDocumentBytesOfflineOrNetwork(doc.url);
      if (cancelled) {
        if (res.isBlobUrl && res.displayUrl.startsWith('blob:')) {
          URL.revokeObjectURL(res.displayUrl);
        }
        return;
      }
      if (res.isBlobUrl) createdBlobUrl = res.displayUrl;
      setResolvedSrc(res.displayUrl);
      setIsCachedOffline(res.isOfflineCached);

      if (isImg) return;

      if (!res.bytes || res.bytes.byteLength < 64) {
        setPdfStatus(navigator.onLine ? 'fallback' : 'error');
        setPdfErrorMsg(
          navigator.onLine
            ? ''
            : 'Yeh PDF offline jaane se pehle cache nahi hui thi. Ek baar online khol lo, hamesha offline chalegi!'
        );
        return;
      }

      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const loadingTask = pdfjs.getDocument({ data: res.bytes.slice(0) });
        const docProxy = (await loadingTask.promise) as unknown as PdfDocLike;
        if (cancelled) {
          void docProxy.destroy?.();
          return;
        }
        loadedPdf = docProxy;
        setPdfDoc(docProxy);
        setPdfStatus('canvas');
      } catch (err) {
        console.warn('PDF.js canvas fallback triggered:', err);
        if (!cancelled) {
          setPdfStatus('fallback');
        }
      }
    })();

    return () => {
      cancelled = true;
      if (loadedPdf) {
        void loadedPdf.destroy?.();
      }
      if (createdBlobUrl && createdBlobUrl.startsWith('blob:')) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [doc]);

  const dueInfo = useMemo(() => getDueStatusInfo(doc?.dueDate), [doc?.dueDate]);

  useEffect(() => {
    if (!doc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, onClose]);

  if (!doc) return null;

  const isImageDoc =
    Boolean(doc.mimeType?.startsWith('image/')) ||
    /\.(png|jpe?g|webp|gif)(\?|$)/i.test(doc.url);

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
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-bold text-white truncate">{doc.title}</span>
              {isCachedOffline && (
                <span
                  data-testid="in-app-pdf-offline-badge"
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 flex-shrink-0"
                >
                  📴 Offline Ready
                </span>
              )}
              {dueInfo && (
                <span
                  data-testid="in-app-pdf-due-badge"
                  className={`text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${dueInfo.badgeClass}`}
                >
                  ⏰ {dueInfo.chipText}
                </span>
              )}
            </div>
            <div className="text-[10px] font-mono text-slate-400 truncate">
              {doc.fileName}
              {pdfDoc ? ` • ${pdfDoc.numPages} page${pdfDoc.numPages > 1 ? 's' : ''}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {pdfStatus === 'canvas' && (
            <div className="hidden sm:flex items-center gap-1 bg-white/10 rounded-xl px-1.5 py-1 border border-white/15">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                className="w-6 h-6 rounded-lg hover:bg-white/15 text-white text-xs font-bold cursor-pointer"
                title="Zoom out"
              >
                −
              </button>
              <span className="text-[10px] font-mono text-slate-200 w-9 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
                className="w-6 h-6 rounded-lg hover:bg-white/15 text-white text-xs font-bold cursor-pointer"
                title="Zoom in"
              >
                +
              </button>
            </div>
          )}

          {!isImageDoc && pdfStatus === 'canvas' && (
            <button
              type="button"
              onClick={() => setPdfStatus('fallback')}
              className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-slate-200 cursor-pointer"
              title="Switch to native browser frame"
            >
              Frame
            </button>
          )}
          {!isImageDoc && pdfStatus === 'fallback' && pdfDoc && (
            <button
              type="button"
              onClick={() => setPdfStatus('canvas')}
              className="px-2 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 cursor-pointer"
            >
              Canvas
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
        </div>
      </div>

      <div ref={scrollBoxRef} className="flex-1 min-h-0 relative bg-zinc-950 overflow-y-auto flex flex-col">
        {isImageDoc ? (
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <img
              src={resolvedSrc || doc.url}
              alt={doc.title}
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
            />
          </div>
        ) : pdfStatus === 'loading' ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-slate-300 text-sm">
            <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
            <span>Loading PDF offline-ready viewer...</span>
          </div>
        ) : pdfStatus === 'error' ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center max-w-md mx-auto">
            <div className="text-3xl">📴</div>
            <p className="text-sm font-semibold text-white">Document Not Cached Offline</p>
            <p className="text-xs text-slate-300">{pdfErrorMsg}</p>
          </div>
        ) : pdfStatus === 'canvas' && pdfDoc ? (
          <div className="w-full py-4 px-2 flex flex-col items-center gap-4">
            {Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1).map((pageNum) => (
              <PdfCanvasPage
                key={`pdf-page-${pageNum}`}
                pdfDoc={pdfDoc}
                pageNumber={pageNum}
                containerWidth={containerWidth}
                zoom={zoom}
              />
            ))}
          </div>
        ) : (
          <iframe
            key={resolvedSrc || doc.url}
            src={resolvedSrc || doc.url}
            title={doc.title}
            className="w-full flex-1 border-0 bg-white min-h-[70vh]"
          />
        )}
      </div>

      <div className="flex-shrink-0 px-3 py-2 bg-[#10121a] border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-slate-300">
        <span className="truncate">
          {dueInfo ? `⏰ ${dueInfo.label} (${dueInfo.chipText}) • ` : ''}
          {isCachedOffline
            ? 'Offline saved hai • ← Back ya right swipe karo app me rehne ke liye.'
            : 'Wapas jaane ke liye ← Back ya right swipe karo.'}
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
  );
}
