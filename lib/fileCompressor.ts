/**
 * Zero-dependency client-side aggressive file compressor for Vercel Blob / KV limit protection.
 * - Images (JPEG/PNG/WebP): iteratively resizes (max 1100px -> 920px -> 760px) and steps quality down
 *   (0.72 -> 0.56 -> 0.42 -> 0.30) trying WebP & JPEG to hit <= 140 KB (keeping sharpest smallest file).
 * - Heavy PDFs (> 650 KB, max 24 pages): renders scanned pages via pdfjs-dist into compressed JPEGs
 *   and packs them into a valid compact PDF — only replaces the original if savings >= 20%!
 */

export interface CompressionSummary {
  originalBytes: number;
  finalBytes: number;
  compressedCount: number;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    } catch {
      resolve(null);
    }
  });
}

async function compressImageAggressively(file: File): Promise<File> {
  if (
    !file.type.startsWith('image/') ||
    file.type === 'image/gif' ||
    file.type === 'image/svg+xml' ||
    file.size <= 45 * 1024
  ) {
    return file;
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      try {
        const targetBytes = 135 * 1024;
        const maxDims = [1100, 920, 760];
        const qualities = [0.7, 0.54, 0.4, 0.3];
        let bestBlob: Blob | null = null;
        let bestExt = '.jpg';

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(file);
          return;
        }

        outer: for (const maxDim of maxDims) {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          canvas.width = w;
          canvas.height = h;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          for (const q of qualities) {
            const webpBlob = await canvasToBlob(canvas, 'image/webp', q);
            const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', q);
            const pick =
              webpBlob && jpegBlob
                ? webpBlob.size < jpegBlob.size
                  ? { blob: webpBlob, ext: '.webp' }
                  : { blob: jpegBlob, ext: '.jpg' }
                : webpBlob
                ? { blob: webpBlob, ext: '.webp' }
                : jpegBlob
                ? { blob: jpegBlob, ext: '.jpg' }
                : null;

            if (pick && (!bestBlob || pick.blob.size < bestBlob.size)) {
              bestBlob = pick.blob;
              bestExt = pick.ext;
            }
            if (bestBlob && bestBlob.size <= targetBytes) {
              break outer;
            }
          }
        }

        URL.revokeObjectURL(url);
        if (!bestBlob || bestBlob.size >= file.size * 0.94) {
          resolve(file);
          return;
        }
        const cleanBase = file.name.replace(/\.[^/.]+$/, '');
        resolve(new File([bestBlob], `${cleanBase}${bestExt}`, { type: bestBlob.type }));
      } catch {
        URL.revokeObjectURL(url);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

function packJpegPagesIntoPdf(
  pages: Array<{ bytes: Uint8Array; widthPx: number; heightPx: number }>
): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0]; // obj 0 unused
  let cursor = 0;

  const pushBytes = (arr: Uint8Array) => {
    chunks.push(arr);
    cursor += arr.byteLength;
  };
  const pushText = (s: string) => pushBytes(enc.encode(s));

  pushText('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const n = pages.length;
  // Object map:
  // 1 = Catalog, 2 = Pages
  // For each page i in 0..n-1: imgObj = 3 + i*3, contentObj = 4 + i*3, pageObj = 5 + i*3
  const kidsRefs = pages.map((_, i) => `${5 + i * 3} 0 R`).join(' ');

  const writeObj = (objNum: number, body: string | Uint8Array[]) => {
    offsets[objNum] = cursor;
    pushText(`${objNum} 0 obj\n`);
    if (typeof body === 'string') {
      pushText(body);
    } else {
      body.forEach(pushBytes);
    }
    pushText('\nendobj\n');
  };

  writeObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  writeObj(2, `<< /Type /Pages /Kids [ ${kidsRefs} ] /Count ${n} >>`);

  for (let i = 0; i < n; i++) {
    const p = pages[i];
    const imgNum = 3 + i * 3;
    const contentNum = 4 + i * 3;
    const pageNum = 5 + i * 3;
    // Standard A4 portrait/landscape fit in points (72 dpi)
    const ptW = p.widthPx >= p.heightPx ? 842 : 595;
    const ptH = Math.round((ptW * p.heightPx) / Math.max(1, p.widthPx));

    writeObj(imgNum, [
      enc.encode(
        `<< /Type /XObject /Subtype /Image /Width ${p.widthPx} /Height ${p.heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.byteLength} >>\nstream\n`
      ),
      p.bytes,
      enc.encode('\nendstream'),
    ]);

    const drawCmd = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im0 Do\nQ`;
    writeObj(contentNum, `<< /Length ${drawCmd.length} >>\nstream\n${drawCmd}\nendstream`);

    writeObj(
      pageNum,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im0 ${imgNum} 0 R >> >> /Contents ${contentNum} 0 R >>`
    );
  }

  const xrefOffset = cursor;
  const totalObjs = 3 + n * 3;
  let xref = `xref\n0 ${totalObjs}\n0000000000 65535 f \n`;
  for (let i = 1; i < totalObjs; i++) {
    xref += `${String(offsets[i] || 0).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  pushText(xref);

  const out = new Uint8Array(cursor);
  let writePos = 0;
  for (const c of chunks) {
    out.set(c, writePos);
    writePos += c.byteLength;
  }
  return out;
}

async function compressHeavyPdfIfHelpful(file: File): Promise<File> {
  // Only attempt on large PDFs (> 650 KB) where re-packing yields real Blob savings
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return file;
  }
  if (file.size < 650 * 1024) return file;

  try {
    const pdfjs = await import('pdfjs-dist');
    if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    }
    const rawBuf = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: rawBuf });
    const doc = await loadingTask.promise;
    if (doc.numPages < 1 || doc.numPages > 24) {
      void loadingTask.destroy();
      return file;
    }

    // Preserve native selectable text/code layers! NEVER rasterize text-based or code PDFs into JPEGs.
    const probePages = Math.min(doc.numPages, 3);
    let embeddedTextChars = 0;
    let embeddedTextItems = 0;
    for (let p = 1; p <= probePages; p++) {
      const probePage = await doc.getPage(p);
      const tc = await probePage.getTextContent();
      const items = tc.items as Array<{ str?: string }>;
      embeddedTextItems += items.length;
      for (const it of items) {
        if (it?.str) embeddedTextChars += it.str.trim().length;
      }
      if (embeddedTextChars >= 40 || embeddedTextItems >= 12) {
        void loadingTask.destroy();
        return file;
      }
    }

    const pages: Array<{ bytes: Uint8Array; widthPx: number; heightPx: number }> = [];
    const scale = doc.numPages > 12 ? 1.15 : 1.35;
    const jpegQ = doc.numPages > 12 ? 0.5 : 0.58;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale });
      const clampScale = Math.min(1, 1240 / Math.max(vp.width, vp.height));
      const finalVp = clampScale < 1 ? page.getViewport({ scale: scale * clampScale }) : vp;
      canvas.width = Math.max(1, Math.round(finalVp.width));
      canvas.height = Math.max(1, Math.round(finalVp.height));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport: finalVp }).promise;
      const blob = await canvasToBlob(canvas, 'image/jpeg', jpegQ);
      if (!blob) return file;
      const bytes = new Uint8Array(await blob.arrayBuffer());
      pages.push({ bytes, widthPx: canvas.width, heightPx: canvas.height });
    }

    const packed = packJpegPagesIntoPdf(pages);
    // Keep compressed version only when at least 18% smaller than original
    if (packed.byteLength >= file.size * 0.82) return file;
    return new File([packed.buffer as ArrayBuffer], file.name, { type: 'application/pdf' });
  } catch {
    return file;
  }
}

export async function compressUploadedFileAggressively(file: File): Promise<File> {
  if (file.type.startsWith('image/')) {
    return compressImageAggressively(file);
  }
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return compressHeavyPdfIfHelpful(file);
  }
  return file;
}
