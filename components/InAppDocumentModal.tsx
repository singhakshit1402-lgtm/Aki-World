'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

interface PdfPageLike {
  getViewport: (opts: { scale: number }) => {
    width: number;
    height: number;
    scale: number;
    rawDims?: unknown;
  };
  render: (params: {
    canvas: HTMLCanvasElement;
    canvasContext: CanvasRenderingContext2D;
    viewport: { width: number; height: number; scale: number };
  }) => { promise: Promise<void>; cancel?: () => void };
  getTextContent: () => Promise<{ items: Array<{ str?: string; hasEOL?: boolean }> }>;
}

interface PdfDocLike {
  numPages: number;
  getPage: (pageNum: number) => Promise<PdfPageLike>;
  destroy?: () => Promise<void>;
}

const CODE_TEXT_EXT_RX =
  /\.(c|cpp|cc|cxx|h|hpp|py|js|jsx|mjs|cjs|ts|tsx|java|html?|css|scss|less|sql|json|xml|ya?ml|sh|bash|bat|ps1|md|txt|csv|log|ini|conf|toml|rs|go|php|rb|kt|kts|swift|dart|r)(\?|$)/i;

function isCodeOrTextDocument(doc: InAppDocumentPayload): boolean {
  const name = doc.fileName || '';
  const mime = (doc.mimeType || '').toLowerCase();
  if (CODE_TEXT_EXT_RX.test(name)) return true;
  if (mime.startsWith('text/')) return true;
  if (
    mime === 'application/json' ||
    mime === 'application/javascript' ||
    mime === 'application/x-javascript' ||
    mime === 'application/typescript' ||
    mime === 'application/xml' ||
    mime === 'application/sql' ||
    mime === 'application/x-sh' ||
    mime === 'application/x-python-code' ||
    mime === 'application/x-httpd-php'
  ) {
    return true;
  }
  return false;
}

function isHtmlDocument(doc: InAppDocumentPayload): boolean {
  return /\.html?(\?|$)/i.test(doc.fileName || '') || (doc.mimeType || '').toLowerCase() === 'text/html';
}

async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function decodeDataUrlText(dataUrl?: string): string | null {
  if (!dataUrl || !dataUrl.startsWith('data:') || !dataUrl.includes('base64,')) return null;
  try {
    const b64 = dataUrl.split('base64,')[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

function PdfCanvasPage({
  pdfDoc,
  pageNumber,
  containerWidth,
  zoom,
  isScannedPdf = false,
}: {
  pdfDoc: PdfDocLike;
  pageNumber: number;
  containerWidth: number;
  zoom: number;
  isScannedPdf?: boolean;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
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
    let activeTextLayer: { cancel?: () => void } | null = null;

    void Promise.all([pdfDoc.getPage(pageNumber), import('pdfjs-dist')]).then(
      async ([page, pdfjs]) => {
        if (cancelled || !canvasRef.current) return;
        const baseVp = page.getViewport({ scale: 1 });
        if (baseVp.width > 0) {
          setAspectRatio(baseVp.height / baseVp.width);
        }
        const targetCssWidth = Math.max(260, Math.min(containerWidth - 16, 920)) * zoom;
        const cssScale = Math.max(0.5, targetCssWidth / Math.max(1, baseVp.width));
        const cssVp = page.getViewport({ scale: cssScale });
        const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
        const renderVp = page.getViewport({ scale: cssScale * dpr });

        const canvas = canvasRef.current;
        canvas.width = Math.floor(renderVp.width);
        canvas.height = Math.floor(renderVp.height);
        canvas.style.width = `${Math.floor(cssVp.width)}px`;
        canvas.style.height = `${Math.floor(cssVp.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        activeTask = page.render({ canvas, canvasContext: ctx, viewport: renderVp });
        try {
          await activeTask.promise;
        } catch (err) {
          if (!cancelled) console.warn('PDF.js page render error:', err);
          return;
        }
        if (cancelled) return;
        setRendered(true);

        // Render selectable PDF.js TextLayer overlay so users can drag-select & copy code/text directly!
        const tlContainer = textLayerRef.current;
        if (tlContainer && typeof pdfjs.TextLayer === 'function') {
          try {
            tlContainer.innerHTML = '';
            tlContainer.style.width = `${Math.floor(cssVp.width)}px`;
            tlContainer.style.height = `${Math.floor(cssVp.height)}px`;
            tlContainer.style.setProperty('--total-scale-factor', String(cssVp.scale));
            const textContent = await page.getTextContent();
            if (cancelled || !textLayerRef.current) return;
            const tl = new pdfjs.TextLayer({
              textContentSource: textContent as never,
              container: tlContainer,
              viewport: cssVp as never,
            });
            activeTextLayer = tl;
            await tl.render();
          } catch (tlErr) {
            if (!cancelled) console.warn('PDF.js text layer skipped:', tlErr);
          }
        }
      }
    );

    return () => {
      cancelled = true;
      try {
        activeTask?.cancel?.();
      } catch {}
      try {
        activeTextLayer?.cancel?.();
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
        <div
          ref={textLayerRef}
          data-testid={`pdf-text-layer-${pageNumber}`}
          className={rendered ? 'pdf-text-layer select-text cursor-text' : 'hidden'}
          style={{
            userSelect: 'text',
            WebkitUserSelect: 'text',
            WebkitTouchCallout: 'default',
          }}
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
      <span className="text-[10px] font-mono text-slate-500">
        Page {pageNumber} of {pdfDoc.numPages} • {isScannedPdf ? 'Image PDF — use Extract Code above' : 'Select & copy enabled'}
      </span>
    </div>
  );
}

export default function InAppDocumentModal({ doc, onClose }: InAppDocumentModalProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>('');
  const [isCachedOffline, setIsCachedOffline] = useState<boolean>(false);
  const [pdfDoc, setPdfDoc] = useState<PdfDocLike | null>(null);
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'loading' | 'canvas' | 'code' | 'fallback' | 'error'>('idle');
  const [pdfErrorMsg, setPdfErrorMsg] = useState<string>('');
  const [codeText, setCodeText] = useState<string>('');
  const [wrapLines, setWrapLines] = useState<boolean>(false);
  const [copiedAll, setCopiedAll] = useState<'idle' | 'copied' | 'error'>('idle');
  const [extractingPdfText, setExtractingPdfText] = useState<boolean>(false);
  const [isScannedPdf, setIsScannedPdf] = useState<boolean>(false);
  const [ocrPageNum, setOcrPageNum] = useState<number>(1);
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);
  const [ocrText, setOcrText] = useState<string>('');
  const [ocrError, setOcrError] = useState<string>('');
  const [ocrDrawerOpen, setOcrDrawerOpen] = useState<boolean>(false);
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
    setCodeText('');
    setCopiedAll('idle');
    setWrapLines(false);
    setIsScannedPdf(false);
    setOcrPageNum(1);
    setOcrLoading(false);
    setOcrText('');
    setOcrError('');
    setOcrDrawerOpen(false);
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
    const isCode = !isImg && isCodeOrTextDocument(doc);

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

      if (isCode) {
        let decoded: string | null = null;
        if (res.bytes && res.bytes.byteLength > 0) {
          decoded = new TextDecoder('utf-8', { fatal: false }).decode(res.bytes);
        } else {
          decoded = decodeDataUrlText(doc.downloadUrl);
        }
        if (decoded !== null) {
          setCodeText(decoded);
          setPdfStatus('code');
          return;
        }
        setPdfStatus(navigator.onLine ? 'fallback' : 'error');
        setPdfErrorMsg(
          navigator.onLine
            ? ''
            : 'Yeh code file offline jaane se pehle cache nahi hui thi. Ek baar online khol lo!'
        );
        return;
      }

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
        // Detect image-only / scanned PDFs (0 embedded text items on first 3 pages)
        try {
          const probeCount = Math.min(docProxy.numPages, 3);
          let totalChars = 0;
          for (let p = 1; p <= probeCount; p++) {
            const pg = await docProxy.getPage(p);
            const tc = await pg.getTextContent();
            for (const it of tc.items) {
              if (it?.str) totalChars += it.str.trim().length;
            }
            if (totalChars >= 8) break;
          }
          if (!cancelled) setIsScannedPdf(totalChars < 8);
        } catch {
          if (!cancelled) setIsScannedPdf(false);
        }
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
  const codeLines = useMemo(() => (codeText ? codeText.replace(/\r\n/g, '\n').split('\n') : []), [codeText]);

  const handleCopyCode = useCallback(async () => {
    const ok = await copyTextSafely(codeText);
    setCopiedAll(ok ? 'copied' : 'error');
    window.setTimeout(() => setCopiedAll('idle'), 2000);
  }, [codeText]);

  const handleCopyPdfText = useCallback(async () => {
    if (!pdfDoc || extractingPdfText) return;
    setExtractingPdfText(true);
    try {
      const chunks: string[] = [];
      const maxPages = Math.min(pdfDoc.numPages, 40);
      for (let p = 1; p <= maxPages; p++) {
        const page = await pdfDoc.getPage(p);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => `${item.str || ''}${item.hasEOL ? '\n' : ' '}`)
          .join('')
          .replace(/[ \t]+\n/g, '\n')
          .trim();
        if (pageText) {
          chunks.push(maxPages > 1 ? `--- Page ${p} ---\n${pageText}` : pageText);
        }
      }
      const combined = chunks.join('\n\n').trim();
      if (!combined) {
        setCopiedAll('error');
      } else {
        const ok = await copyTextSafely(combined);
        setCopiedAll(ok ? 'copied' : 'error');
      }
    } catch {
      setCopiedAll('error');
    } finally {
      setExtractingPdfText(false);
      window.setTimeout(() => setCopiedAll('idle'), 2200);
    }
  }, [pdfDoc, extractingPdfText]);

  const handleExtractScannedPageOcr = useCallback(
    async (pageNum: number) => {
      if (!pdfDoc || ocrLoading) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setOcrDrawerOpen(true);
        setOcrError('Scanned PDF se code extract karne ke liye ek baar internet chahiye.');
        return;
      }
      setOcrDrawerOpen(true);
      setOcrLoading(true);
      setOcrError('');
      setOcrText('');
      setOcrPageNum(pageNum);
      try {
        const page = await pdfDoc.getPage(pageNum);
        const vp = page.getViewport({ scale: 1 });
        const scale = Math.min(2.2, 1320 / Math.max(1, Math.max(vp.width, vp.height)));
        const renderVp = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(renderVp.width));
        canvas.height = Math.max(1, Math.round(renderVp.height));
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport: renderVp }).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split('base64,')[1] || '';
        if (!base64) throw new Error('Could not encode page image');

        let parsedUser: Record<string, unknown> | undefined;
        try {
          const rawU =
            localStorage.getItem('campus_user') || sessionStorage.getItem('campus_tab_user');
          if (rawU) parsedUser = JSON.parse(rawU) as Record<string, unknown>;
        } catch {}

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              {
                role: 'user',
                content:
                  'Transcribe ALL visible source code and text from this attached PDF page EXACTLY verbatim line-by-line preserving indentation. Do NOT explain, do NOT summarize, do NOT skip lines, do NOT add extra commentary. Output only the extracted code/text cleanly inside a code block.',
              },
            ],
            user: parsedUser,
            attachment: {
              name: `${doc?.fileName || 'page'}_p${pageNum}.jpg`,
              mimeType: 'image/jpeg',
              dataBase64: base64,
            },
          }),
        });
        const rawText = await res.text();
        if (!res.ok) {
          throw new Error(`OCR request failed (${res.status}). Thodi der baad retry karo.`);
        }
        const data = JSON.parse(rawText) as { reply?: string; geminiActive?: boolean };
        let extracted = String(data.reply || '').replace(/\[SUGGESTIONS\|[^\]]*\]/g, '').trim();
        if (!data.geminiActive && extracted.includes('Live AI Solver abhi busy')) {
          throw new Error('Live AI OCR abhi busy hai — thodi der baad retry karo.');
        }
        // Unwrap outer fenced code block if the model returned a single fenced block
        const fenceMatch = extracted.match(/^```[a-zA-Z0-9_+-]*\n([\s\S]*?)\n```$/);
        if (fenceMatch) extracted = fenceMatch[1];
        if (!extracted) {
          throw new Error('Is page se clear code/text extract nahi ho paaya.');
        }
        setOcrText(extracted);
      } catch (err) {
        setOcrError(err instanceof Error ? err.message : 'Extraction failed.');
      } finally {
        setOcrLoading(false);
      }
    },
    [pdfDoc, ocrLoading, doc?.fileName]
  );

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
  const isCodeDoc = !isImageDoc && isCodeOrTextDocument(doc);
  const isHtmlDoc = isCodeDoc && isHtmlDocument(doc);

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
              {pdfStatus === 'code' ? ` • ${codeLines.length} lines • Drag cursor to copy` : ''}
              {pdfDoc ? ` • ${pdfDoc.numPages} page${pdfDoc.numPages > 1 ? 's' : ''}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {(pdfStatus === 'canvas' || pdfStatus === 'code') && (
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

          {pdfStatus === 'code' && (
            <>
              <button
                type="button"
                onClick={() => setWrapLines((w) => !w)}
                className={`px-2 py-1.5 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                  wrapLines
                    ? 'bg-sky-500/25 border-sky-400/45 text-sky-100'
                    : 'bg-white/10 hover:bg-white/20 border-white/20 text-slate-200'
                }`}
                title="Toggle line wrap"
              >
                Wrap
              </button>
              <button
                type="button"
                data-testid="in-app-copy-code-btn"
                onClick={() => void handleCopyCode()}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                  copiedAll === 'copied'
                    ? 'bg-emerald-500 border-emerald-300 text-black'
                    : copiedAll === 'error'
                    ? 'bg-amber-500/30 border-amber-400 text-amber-100'
                    : 'bg-cyan-500/25 hover:bg-cyan-500/40 border-cyan-400/45 text-cyan-100'
                }`}
              >
                {copiedAll === 'copied' ? '✓ Copied' : copiedAll === 'error' ? 'Select Manually' : '📋 Copy'}
              </button>
              {isHtmlDoc && (
                <button
                  type="button"
                  onClick={() => setPdfStatus('fallback')}
                  className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-slate-200 cursor-pointer"
                  title="Preview HTML safely"
                >
                  Preview
                </button>
              )}
            </>
          )}

          {!isImageDoc && pdfStatus === 'canvas' && (
            <>
              {isScannedPdf ? (
                <button
                  type="button"
                  data-testid="in-app-extract-ocr-btn"
                  onClick={() => void handleExtractScannedPageOcr(ocrPageNum)}
                  disabled={ocrLoading}
                  className="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer bg-amber-500/25 hover:bg-amber-500/40 border-amber-400/50 text-amber-100"
                  title="Extract copyable code/text from this scanned/image PDF page"
                >
                  {ocrLoading ? 'Extracting...' : '🔍 Extract Code'}
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="in-app-copy-pdf-text-btn"
                  onClick={() => void handleCopyPdfText()}
                  disabled={extractingPdfText}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                    copiedAll === 'copied'
                      ? 'bg-emerald-500 border-emerald-300 text-black'
                      : copiedAll === 'error'
                      ? 'bg-amber-500/25 border-amber-400/50 text-amber-100'
                      : 'bg-cyan-500/20 hover:bg-cyan-500/35 border-cyan-400/40 text-cyan-100'
                  }`}
                  title="Copy text/code extracted from this PDF"
                >
                  {extractingPdfText
                    ? '...'
                    : copiedAll === 'copied'
                    ? '✓ Copied'
                    : copiedAll === 'error'
                    ? 'Scanned?'
                    : '📋 Copy Text'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setPdfStatus('fallback')}
                className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold text-slate-200 cursor-pointer"
                title="Switch to native browser frame"
              >
                Frame
              </button>
            </>
          )}

          {!isImageDoc && pdfStatus === 'fallback' && (pdfDoc || codeText) && (
            <button
              type="button"
              onClick={() => setPdfStatus(codeText ? 'code' : 'canvas')}
              className="px-2 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 cursor-pointer"
            >
              {codeText ? 'Code' : 'Canvas'}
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
            <span>Loading {isCodeDoc ? 'code viewer' : 'PDF offline-ready viewer'}...</span>
          </div>
        ) : pdfStatus === 'error' ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center max-w-md mx-auto">
            <div className="text-3xl">📴</div>
            <p className="text-sm font-semibold text-white">Document Not Cached Offline</p>
            <p className="text-xs text-slate-300">{pdfErrorMsg}</p>
          </div>
        ) : pdfStatus === 'code' ? (
          <div className="flex-1 overflow-auto p-3 sm:p-5">
            <div className="max-w-5xl mx-auto rounded-2xl border border-white/15 bg-[#0b0e14] shadow-2xl overflow-hidden">
              <div className="px-4 py-2 bg-white/[0.04] border-b border-white/10 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
                <span className="truncate">{doc.fileName}</span>
                <span className="text-emerald-300 flex-shrink-0">🖱️ Cursor se select & copy enabled</span>
              </div>
              <div
                className="flex overflow-x-auto"
                style={{ fontSize: `${Math.round(13 * zoom)}px`, lineHeight: 1.65 }}
              >
                {/* Non-selectable line numbers so cursor drag copies pure code cleanly */}
                <div
                  aria-hidden="true"
                  className="select-none pointer-events-none flex-shrink-0 py-4 pl-3 pr-3 text-right font-mono text-slate-500 border-r border-white/10 bg-black/25"
                >
                  {codeLines.map((_, idx) => (
                    <div key={`ln-${idx}`}>{idx + 1}</div>
                  ))}
                </div>
                <pre
                  data-testid="in-app-code-content"
                  tabIndex={0}
                  className={`flex-1 min-w-0 py-4 px-4 font-mono text-emerald-100 select-text cursor-text focus:outline-none ${
                    wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                  }`}
                  style={{
                    userSelect: 'text',
                    WebkitUserSelect: 'text',
                    WebkitTouchCallout: 'default',
                  }}
                >
                  <code className="select-text cursor-text">{codeText}</code>
                </pre>
              </div>
            </div>
          </div>
        ) : pdfStatus === 'canvas' && pdfDoc ? (
          <div className="w-full py-4 px-2 flex flex-col items-center gap-4">
            {isScannedPdf && (
              <div
                data-testid="scanned-pdf-banner"
                className="w-full max-w-4xl rounded-2xl bg-amber-950/50 border border-amber-400/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-100 shadow-lg"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-bold">⚠️ Image / Scanned PDF Detected (No Embedded Text Layer)</div>
                  <div className="text-[11px] text-amber-200/85">
                    Is PDF ke andar real text nahi hai (sirf images hain), isliye direct cursor selection possible nahi. Page select karke <strong>Extract Code</strong> dabao (on-demand AI OCR — zero extra idle limit) ya original text PDF re-upload karo!
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <select
                    aria-label="Select page to extract code"
                    value={ocrPageNum}
                    onChange={(e) => setOcrPageNum(Number(e.target.value))}
                    className="rounded-lg bg-black/70 border border-amber-400/40 px-2 py-1.5 text-[11px] font-mono text-white outline-none [color-scheme:dark]"
                  >
                    {Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1).map((n) => (
                      <option key={`ocr-p-${n}`} value={n}>
                        Page {n}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    data-testid="scanned-banner-extract-btn"
                    onClick={() => void handleExtractScannedPageOcr(ocrPageNum)}
                    disabled={ocrLoading}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-bold text-[11px] cursor-pointer"
                  >
                    {ocrLoading ? 'Extracting...' : `🔍 Extract Page ${ocrPageNum}`}
                  </button>
                </div>
              </div>
            )}

            {ocrDrawerOpen && (
              <div
                data-testid="scanned-ocr-drawer"
                className="w-full max-w-4xl rounded-2xl border border-cyan-400/40 bg-[#0b0e14] shadow-2xl overflow-hidden"
              >
                <div className="px-4 py-2 bg-cyan-950/40 border-b border-white/10 flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-cyan-200 font-bold">
                    Page {ocrPageNum} Extracted Code / Text (Cursor Copy Ready)
                  </span>
                  <div className="flex items-center gap-2">
                    {ocrText && (
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await copyTextSafely(ocrText);
                          setCopiedAll(ok ? 'copied' : 'error');
                          window.setTimeout(() => setCopiedAll('idle'), 2000);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-400/40 text-cyan-100 font-bold cursor-pointer"
                      >
                        {copiedAll === 'copied' ? '✓ Copied' : '📋 Copy All'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setOcrDrawerOpen(false)}
                      className="px-2 py-1 rounded-lg bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                {ocrLoading ? (
                  <div className="p-5 flex items-center gap-2.5 text-xs text-slate-300">
                    <div className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                    <span>Reading Page {ocrPageNum} code verbatim...</span>
                  </div>
                ) : ocrError ? (
                  <div className="p-4 text-xs text-amber-200">{ocrError}</div>
                ) : (
                  <pre
                    className="p-4 text-xs font-mono text-emerald-100 whitespace-pre overflow-x-auto max-h-80 select-text cursor-text"
                    style={{ userSelect: 'text', WebkitUserSelect: 'text', WebkitTouchCallout: 'default' }}
                  >
                    <code className="select-text cursor-text">{ocrText}</code>
                  </pre>
                )}
              </div>
            )}

            {Array.from({ length: pdfDoc.numPages }, (_, i) => i + 1).map((pageNum) => (
              <PdfCanvasPage
                key={`pdf-page-${pageNum}`}
                pdfDoc={pdfDoc}
                pageNumber={pageNum}
                containerWidth={containerWidth}
                zoom={zoom}
                isScannedPdf={isScannedPdf}
              />
            ))}
          </div>
        ) : (
          <iframe
            key={resolvedSrc || doc.url}
            src={resolvedSrc || doc.url}
            title={doc.title}
            sandbox={isHtmlDoc ? '' : undefined}
            className="w-full flex-1 border-0 bg-white min-h-[70vh]"
          />
        )}
      </div>

      <div className="flex-shrink-0 px-3 py-2 bg-[#10121a] border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-slate-300">
        <span className="truncate">
          {dueInfo ? `⏰ ${dueInfo.label} (${dueInfo.chipText}) • ` : ''}
          {pdfStatus === 'code' || pdfStatus === 'canvas'
            ? 'Cursor drag / long-press se copy karo • ← Back app me wapas jaane ke liye.'
            : isCachedOffline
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
