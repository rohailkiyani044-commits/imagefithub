import type { PDFFont, PDFImage } from 'pdf-lib';
import type {
  EditorAsset,
  EditorPageState,
  PageNumberPosition,
  PageNumbersConfig,
  PageRotation,
  PdfFontFamily,
  TextAlign,
} from './pdfEditorTypes';
import { normalizeRotation } from './pdfEditorTypes';

export interface ExportEditedPdfOptions {
  sourceBytes: Uint8Array;
  pages: EditorPageState[];
  assets: Record<string, EditorAsset>;
  pageNumbers: PageNumbersConfig;
  onProgress?: (message: string) => void;
}

interface CropBoxRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function hexToRgbComponents(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0.1, g: 0.1, b: 0.1 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

/**
 * Maps normalized visual coordinates (vx, vy in [0..1], top-left origin of the upright page
 * rotated clockwise by `finalRot`) into unrotated PDF page points inside `cropBox`.
 */
export function visualToPdfPoint(
  vx: number,
  vy: number,
  cropBox: CropBoxRect,
  finalRot: PageRotation
): { x: number; y: number } {
  let u = vx;
  let v = 1 - vy;
  if (finalRot === 90) {
    u = vy;
    v = vx;
  } else if (finalRot === 180) {
    u = 1 - vx;
    v = vy;
  } else if (finalRot === 270) {
    u = 1 - vy;
    v = 1 - vx;
  }
  return {
    x: cropBox.x + u * cropBox.width,
    y: cropBox.y + v * cropBox.height,
  };
}

export function getVisualDimensions(
  cropBox: CropBoxRect,
  finalRot: PageRotation
): { visW: number; visH: number } {
  if (finalRot === 90 || finalRot === 270) {
    return { visW: cropBox.height, visH: cropBox.width };
  }
  return { visW: cropBox.width, visH: cropBox.height };
}

function normalizeCommonUnicode(input: string): string {
  return input
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2022/g, '*');
}

function sanitizePdfText(raw: string, font: PDFFont): string {
  const normalized = normalizeCommonUnicode(raw);
  let safe = '';
  for (const ch of normalized) {
    if (ch === '\r') continue;
    try {
      font.encodeText(ch);
      safe += ch;
    } catch {
      safe += '?';
    }
  }
  return safe;
}

function wrapLinesToWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  const safeMaxW = Math.max(12, maxWidth);

  for (const para of paragraphs) {
    if (para.length === 0) {
      lines.push('');
      continue;
    }
    const words = para.split(/(\s+)/);
    let current = '';
    for (const token of words) {
      const candidate = current + token;
      const candWidth = font.widthOfTextAtSize(candidate.trimEnd(), fontSize);
      if (current.length > 0 && candWidth > safeMaxW && token.trim().length > 0) {
        lines.push(current.trimEnd());
        current = token.trimStart();
      } else {
        current = candidate;
      }
    }
    lines.push(current.trimEnd());
  }

  return lines.length > 0 ? lines : [''];
}

function decodeDataUrlBytes(dataUrl: string): { mime: string; bytes: Uint8Array } {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Invalid image asset data URL.');
  }
  const header = dataUrl.slice(5, commaIdx);
  const mime = header.split(';')[0] || 'image/png';
  const base64 = dataUrl.slice(commaIdx + 1);
  const binary =
    typeof atob === 'function'
      ? atob(base64)
      : Buffer.from(base64, 'base64').toString('binary');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { mime, bytes };
}

async function convertDataUrlToPngBytes(dataUrl: string): Promise<Uint8Array> {
  if (typeof document === 'undefined') {
    throw new Error('Canvas conversion requires a browser environment for non-PNG/JPG images.');
  }
  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to decode inserted image asset.'));
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || 1;
  canvas.height = img.naturalHeight || 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to acquire 2D canvas context for image embedding.');
  ctx.drawImage(img, 0, 0);
  const pngUrl = canvas.toDataURL('image/png');
  canvas.width = 0;
  canvas.height = 0;
  return decodeDataUrlBytes(pngUrl).bytes;
}

function getFontKey(family: PdfFontFamily, bold: boolean, italic: boolean): string {
  return `${family}:${bold ? 'B' : 'R'}:${italic ? 'I' : 'R'}`;
}

export async function exportEditedPdf({
  sourceBytes,
  pages,
  assets,
  pageNumbers,
  onProgress,
}: ExportEditedPdfOptions): Promise<Uint8Array> {
  if (!pages.length) {
    throw new Error('Cannot export an empty document with zero pages.');
  }

  onProgress?.('Loading PDF document…');
  const { PDFDocument, StandardFonts, degrees, rgb, LineCapStyle } =
    await import('pdf-lib');

  let srcDoc: Awaited<ReturnType<typeof PDFDocument.load>>;
  try {
    srcDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/encrypt|password/i.test(msg)) {
      throw new Error(
        'This PDF is password-protected or encrypted and cannot be edited locally without unlocking first.'
      );
    }
    throw new Error('Unable to parse PDF for export. The file may be corrupted.');
  }

  const outDoc = await PDFDocument.create();
  const fontCache = new Map<string, PDFFont>();
  const imageCache = new Map<string, PDFImage>();

  const getFont = async (
    family: PdfFontFamily,
    bold: boolean,
    italic: boolean
  ): Promise<PDFFont> => {
    const key = getFontKey(family, bold, italic);
    const cached = fontCache.get(key);
    if (cached) return cached;

    let stdFont = StandardFonts.Helvetica;
    if (family === 'helvetica') {
      stdFont =
        bold && italic
          ? StandardFonts.HelveticaBoldOblique
          : bold
            ? StandardFonts.HelveticaBold
            : italic
              ? StandardFonts.HelveticaOblique
              : StandardFonts.Helvetica;
    } else if (family === 'times') {
      stdFont =
        bold && italic
          ? StandardFonts.TimesRomanBoldItalic
          : bold
            ? StandardFonts.TimesRomanBold
            : italic
              ? StandardFonts.TimesRomanItalic
              : StandardFonts.TimesRoman;
    } else if (family === 'courier') {
      stdFont =
        bold && italic
          ? StandardFonts.CourierBoldOblique
          : bold
            ? StandardFonts.CourierBold
            : italic
              ? StandardFonts.CourierOblique
              : StandardFonts.Courier;
    }

    const embedded = await outDoc.embedFont(stdFont);
    fontCache.set(key, embedded);
    return embedded;
  };

  const getEmbeddedImage = async (assetId: string): Promise<PDFImage | null> => {
    const existing = imageCache.get(assetId);
    if (existing) return existing;
    const asset = assets[assetId];
    if (!asset) return null;

    const { mime, bytes } = decodeDataUrlBytes(asset.dataUrl);
    let embedded: PDFImage;
    if (mime === 'image/png') {
      embedded = await outDoc.embedPng(bytes);
    } else if (mime === 'image/jpeg' || mime === 'image/jpg') {
      embedded = await outDoc.embedJpg(bytes);
    } else {
      const pngBytes = await convertDataUrlToPngBytes(asset.dataUrl);
      embedded = await outDoc.embedPng(pngBytes);
    }
    imageCache.set(assetId, embedded);
    return embedded;
  };

  onProgress?.('Preparing pages…');

  for (let i = 0; i < pages.length; i++) {
    onProgress?.(`Applying edits to page ${i + 1} of ${pages.length}…`);
    const pageState = pages[i];
    const [page] = await outDoc.copyPages(srcDoc, [
      pageState.sourcePageIndex,
    ]);
    outDoc.addPage(page);

    const origRot = normalizeRotation(page.getRotation().angle);
    const finalRot = normalizeRotation(origRot + pageState.rotationDelta);
    page.setRotation(degrees(finalRot));

    const cropBox = page.getCropBox();
    const { visW, visH } = getVisualDimensions(cropBox, finalRot);

    for (const ann of pageState.annotations) {
      if (ann.type === 'highlight' || ann.type === 'rect' || ann.type === 'whiteout') {
        const { r, g, b } = hexToRgbComponents(ann.color);
        const anchor = visualToPdfPoint(ann.x, ann.y + ann.h, cropBox, finalRot);
        const rectW = Math.max(2, ann.w * visW);
        const rectH = Math.max(2, ann.h * visH);

        if (ann.type === 'highlight') {
          page.drawRectangle({
            x: anchor.x,
            y: anchor.y,
            width: rectW,
            height: rectH,
            color: rgb(r, g, b),
            opacity: ann.opacity ?? 0.35,
            rotate: degrees(finalRot),
          });
        } else if (ann.type === 'whiteout') {
          page.drawRectangle({
            x: anchor.x,
            y: anchor.y,
            width: rectW,
            height: rectH,
            color: rgb(r, g, b),
            opacity: 1,
            rotate: degrees(finalRot),
          });
        } else {
          page.drawRectangle({
            x: anchor.x,
            y: anchor.y,
            width: rectW,
            height: rectH,
            borderColor: rgb(r, g, b),
            borderWidth: Math.max(0.5, ann.strokeWidth),
            opacity: ann.opacity ?? 1,
            rotate: degrees(finalRot),
          });
        }
      } else if (ann.type === 'ellipse') {
        const { r, g, b } = hexToRgbComponents(ann.color);
        const center = visualToPdfPoint(
          ann.x + ann.w / 2,
          ann.y + ann.h / 2,
          cropBox,
          finalRot
        );
        const rx = Math.max(1, (ann.w * visW) / 2);
        const ry = Math.max(1, (ann.h * visH) / 2);
        const swapped = finalRot === 90 || finalRot === 270;
        page.drawEllipse({
          x: center.x,
          y: center.y,
          xScale: swapped ? ry : rx,
          yScale: swapped ? rx : ry,
          borderColor: rgb(r, g, b),
          borderWidth: Math.max(0.5, ann.strokeWidth),
          borderOpacity: ann.opacity ?? 1,
        });
      } else if (ann.type === 'underline') {
        const { r, g, b } = hexToRgbComponents(ann.color);
        const p1 = visualToPdfPoint(ann.x, ann.y, cropBox, finalRot);
        const p2 = visualToPdfPoint(ann.x + ann.w, ann.y, cropBox, finalRot);
        page.drawLine({
          start: p1,
          end: p2,
          thickness: Math.max(1, ann.strokeWidth),
          color: rgb(r, g, b),
          lineCap: LineCapStyle.Round,
        });
      } else if (ann.type === 'line' || ann.type === 'arrow') {
        const { r, g, b } = hexToRgbComponents(ann.color);
        const thickness = Math.max(1, ann.strokeWidth);
        const start = visualToPdfPoint(ann.x1, ann.y1, cropBox, finalRot);
        const end = visualToPdfPoint(ann.x2, ann.y2, cropBox, finalRot);
        page.drawLine({
          start,
          end,
          thickness,
          color: rgb(r, g, b),
          lineCap: LineCapStyle.Round,
        });

        if (ann.type === 'arrow') {
          const vx1 = ann.x1 * visW;
          const vy1 = ann.y1 * visH;
          const vx2 = ann.x2 * visW;
          const vy2 = ann.y2 * visH;
          const angle = Math.atan2(vy2 - vy1, vx2 - vx1);
          const headLen = Math.max(10, thickness * 4);
          const spread = Math.PI / 6;
          const leftPt = visualToPdfPoint(
            (vx2 - headLen * Math.cos(angle - spread)) / visW,
            (vy2 - headLen * Math.sin(angle - spread)) / visH,
            cropBox,
            finalRot
          );
          const rightPt = visualToPdfPoint(
            (vx2 - headLen * Math.cos(angle + spread)) / visW,
            (vy2 - headLen * Math.sin(angle + spread)) / visH,
            cropBox,
            finalRot
          );
          page.drawLine({
            start: end,
            end: leftPt,
            thickness,
            color: rgb(r, g, b),
            lineCap: LineCapStyle.Round,
          });
          page.drawLine({
            start: end,
            end: rightPt,
            thickness,
            color: rgb(r, g, b),
            lineCap: LineCapStyle.Round,
          });
        }
      } else if (ann.type === 'draw') {
        if (ann.points.length >= 2) {
          const { r, g, b } = hexToRgbComponents(ann.color);
          const thickness = Math.max(1, ann.strokeWidth);
          const visualOrigin = visualToPdfPoint(0, 0, cropBox, finalRot);
          const pts = ann.points.map((pt) => {
            const px = (pt.x * visW).toFixed(2);
            const py = (pt.y * visH).toFixed(2);
            return `${px} ${py}`;
          });
          const svgPath = `M ${pts[0]} ${pts
            .slice(1)
            .map((p) => `L ${p}`)
            .join(' ')}`;
          page.drawSvgPath(svgPath, {
            x: visualOrigin.x,
            y: visualOrigin.y,
            rotate: degrees(finalRot),
            borderColor: rgb(r, g, b),
            borderWidth: thickness,
            borderLineCap: LineCapStyle.Round,
          });
        }
      } else if (ann.type === 'text') {
        const font = await getFont(ann.fontFamily, ann.bold, ann.italic);
        const safeText = sanitizePdfText(ann.text, font);
        if (!safeText.trim()) continue;
        const { r, g, b } = hexToRgbComponents(ann.color);
        const boxW = Math.max(24, ann.w * visW);
        const fontSize = Math.max(6, Math.min(96, ann.fontSize));
        const lineHeight = fontSize * 1.25;
        const wrapped = wrapLinesToWidth(safeText, font, fontSize, boxW - 4);

        const padX = 2;
        const topOffsetPts = fontSize * 0.95;

        wrapped.forEach((line, lineIdx) => {
          if (!line) return;
          const lineW = font.widthOfTextAtSize(line, fontSize);
          let vxOffset = padX;
          const align: TextAlign = ann.align ?? 'left';
          if (align === 'center') {
            vxOffset = Math.max(0, (boxW - lineW) / 2);
          } else if (align === 'right') {
            vxOffset = Math.max(0, boxW - lineW - padX);
          }

          const vx = ann.x + vxOffset / visW;
          const vy = ann.y + (topOffsetPts + lineIdx * lineHeight) / visH;
          const pt = visualToPdfPoint(vx, vy, cropBox, finalRot);
          page.drawText(line, {
            x: pt.x,
            y: pt.y,
            size: fontSize,
            font,
            color: rgb(r, g, b),
            rotate: degrees(finalRot),
          });
        });
      } else if (ann.type === 'image' || ann.type === 'signature') {
        const embedded = await getEmbeddedImage(ann.assetId);
        if (!embedded) continue;
        const drawW = Math.max(4, ann.w * visW);
        const drawH = Math.max(4, ann.h * visH);
        const anchor = visualToPdfPoint(ann.x, ann.y + ann.h, cropBox, finalRot);
        page.drawImage(embedded, {
          x: anchor.x,
          y: anchor.y,
          width: drawW,
          height: drawH,
          rotate: degrees(finalRot),
        });
      }
    }

    if (pageNumbers.enabled) {
      const numFont = await getFont('helvetica', false, false);
      const label = String((pageNumbers.startNumber || 1) + i);
      const fontSize = 11;
      const textW = numFont.widthOfTextAtSize(label, fontSize);
      const pos: PageNumberPosition = pageNumbers.position || 'bottom-center';
      let vxPts = visW / 2 - textW / 2;
      if (pos === 'bottom-right') {
        vxPts = Math.max(16, visW - 36 - textW);
      } else if (pos === 'bottom-left') {
        vxPts = 36;
      }
      const vyPts = Math.max(16, visH - 22);
      const pt = visualToPdfPoint(vxPts / visW, vyPts / visH, cropBox, finalRot);
      page.drawText(label, {
        x: pt.x,
        y: pt.y,
        size: fontSize,
        font: numFont,
        color: rgb(0.25, 0.25, 0.25),
        rotate: degrees(finalRot),
      });
    }
  }

  onProgress?.('Finalizing PDF file…');
  return await outDoc.save({ useObjectStreams: true });
}
