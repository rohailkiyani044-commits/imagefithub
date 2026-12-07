import type { PDFPageProxy } from 'pdfjs-dist';
import type { StreamTextBlockMeta } from './pdfContentStreamEdit';
import type {
  DetectedPdfTextBlock,
  PageRotation,
  PdfFontFamily,
  WritingDirection,
} from './pdfEditorTypes';
import { clampUnit, normalizeRotation } from './pdfEditorTypes';

export interface PageTextExtractionResult {
  blocks: DetectedPdfTextBlock[];
  isLikelyScanned: boolean;
  hasImages: boolean;
}

interface RawMappedItem {
  text: string;
  bx: number;
  by: number;
  endX: number;
  endY: number;
  widthPts: number;
  fontSizePts: number;
  angleDeg: number;
  rawFontName: string;
  pdfFontKey: string;
  fontFamilyHint: string;
  ascentRatio: number;
  descentRatio: number;
  transform: [number, number, number, number, number, number];
}

interface NormBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

function multiplyMatrices(
  m1: number[],
  m2: number[]
): [number, number, number, number, number, number] {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function classifyFont(
  rawBaseFont: string,
  styleFontFamily: string,
  meta?: StreamTextBlockMeta
): {
  mappedFontFamily: PdfFontFamily;
  fontWeight: number;
  bold: boolean;
  italic: boolean;
  italicAngle: number;
  isEmbeddedOrSubsetFont: boolean;
} {
  const combined = `${rawBaseFont} ${styleFontFamily}`.toLowerCase();
  const fd = meta?.fontDetail;
  const cleanName = (fd?.baseFont || rawBaseFont).replace(/^[A-Z]{6}\+/, '');
  const isSubset = fd?.isSubset ?? /^[A-Z]{6}\+/.test(rawBaseFont);
  const isKnownStandard =
    /^(helvetica|times|courier|arial|timesnewroman|couriernew)/i.test(cleanName);

  const fontWeight =
    fd?.fontWeight ??
    (/\b(black|heavy|800|900)\b/i.test(combined)
      ? 800
      : /\b(bold|700)\b/i.test(combined) || /[-_,](bd|b|bold)\b/i.test(combined)
        ? 700
        : /\b(semibold|demibold|demi|medium|500|600)\b/i.test(combined)
          ? 600
          : 400);

  const bold = fontWeight >= 600;
  const italicAngle =
    fd?.italicAngle ??
    (/\b(italic|oblique|slant)\b/i.test(combined) || /[-_,](it|obl|i)\b/i.test(combined)
      ? -12
      : 0);
  const italic =
    italicAngle !== 0 ||
    /\b(italic|oblique|slant)\b/i.test(combined) ||
    /[-_,](it|obl|i)\b/i.test(combined);

  let mappedFontFamily: PdfFontFamily = 'helvetica';
  if (/\bcourier\b|\bmono(space)?\b|consolas|menlo|inconsolata|\bcode\b/i.test(combined)) {
    mappedFontFamily = 'courier';
  } else if (
    !/\bsans-serif\b/i.test(combined) &&
    /(\btimes\b|\bserif\b|georgia|garamond|palatino|cambria|minion|cambria)/i.test(combined)
  ) {
    mappedFontFamily = 'times';
  }

  return {
    mappedFontFamily,
    fontWeight,
    bold,
    italic,
    italicAngle,
    isEmbeddedOrSubsetFont:
      Boolean(fd?.isCID) ||
      isSubset ||
      (!isKnownStandard && !/^(sans-serif|serif|monospace)$/i.test(cleanName.trim())),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const hex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

function boxesOverlap(a: NormBox, b: NormBox): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function sampleRegionColors(
  canvas: HTMLCanvasElement | null,
  normX: number,
  normY: number,
  normW: number,
  normH: number,
  imageBoxes: NormBox[]
): { fgColor: string; bgColor: string; bgComplex: boolean } {
  const blockBox: NormBox = { x: normX, y: normY, w: normW, h: normH };
  const overlapsImage = imageBoxes.some((img) => boxesOverlap(blockBox, img));

  if (!canvas || canvas.width < 4 || canvas.height < 4) {
    return { fgColor: '#111827', bgColor: '#ffffff', bgComplex: overlapsImage };
  }
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { fgColor: '#111827', bgColor: '#ffffff', bgComplex: overlapsImage };
  }

  const cw = canvas.width;
  const ch = canvas.height;
  const x0 = Math.max(0, Math.floor(normX * cw) - 3);
  const y0 = Math.max(0, Math.floor(normY * ch) - 2);
  const x1 = Math.min(cw - 1, Math.ceil((normX + normW) * cw) + 3);
  const y1 = Math.min(ch - 1, Math.ceil((normY + normH) * ch) + 2);

  const rw = Math.max(1, x1 - x0);
  const rh = Math.max(1, y1 - y0);
  if (rw * rh > 250_000) {
    return { fgColor: '#111827', bgColor: '#ffffff', bgComplex: overlapsImage };
  }

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(x0, y0, rw, rh).data;
  } catch {
    return { fgColor: '#111827', bgColor: '#ffffff', bgComplex: overlapsImage };
  }

  const borderSamples: Array<[number, number, number]> = [];
  const borderBuckets = new Map<string, { r: number; g: number; b: number; count: number }>();
  const addBorderPx = (px: number, py: number) => {
    const idx = (py * rw + px) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    borderSamples.push([r, g, b]);
    const key = `${r >> 3},${g >> 3},${b >> 3}`;
    const existing = borderBuckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.count++;
    } else {
      borderBuckets.set(key, { r, g, b, count: 1 });
    }
  };

  const stepX = Math.max(1, Math.floor(rw / 20));
  const stepY = Math.max(1, Math.floor(rh / 8));
  for (let px = 0; px < rw; px += stepX) {
    addBorderPx(px, 0);
    addBorderPx(px, rh - 1);
  }
  for (let py = 0; py < rh; py += stepY) {
    addBorderPx(0, py);
    addBorderPx(rw - 1, py);
  }

  let bgR = 255;
  let bgG = 255;
  let bgB = 255;
  let bestCount = -1;
  for (const b of borderBuckets.values()) {
    if (b.count > bestCount) {
      bestCount = b.count;
      bgR = b.r / b.count;
      bgG = b.g / b.count;
      bgB = b.b / b.count;
    }
  }

  // Detect gradients / patterns / non-uniform perimeter backgrounds
  let spreadCount = 0;
  for (const [r, g, b] of borderSamples) {
    const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
    if (diff > 45) spreadCount++;
  }
  const hasGradientOrTexture =
    borderSamples.length > 0 && spreadCount / borderSamples.length > 0.28;

  // Estimate foreground ink color using interior pixels contrasting most against background
  let fgSumR = 0;
  let fgSumG = 0;
  let fgSumB = 0;
  let fgCount = 0;
  let maxDist = 0;

  const inStepX = Math.max(1, Math.floor(rw / 48));
  const inStepY = Math.max(1, Math.floor(rh / 24));
  const candidates: Array<{ r: number; g: number; b: number; dist: number }> = [];
  for (let py = 1; py < rh - 1; py += inStepY) {
    for (let px = 1; px < rw - 1; px += inStepX) {
      const idx = (py * rw + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
      if (dist > 65) {
        if (dist > maxDist) maxDist = dist;
        candidates.push({ r, g, b, dist });
      }
    }
  }

  // Filter toward crisp core ink pixels (at least 55% of peak contrast) to avoid anti-aliased edge wash
  const threshold = Math.max(65, maxDist * 0.55);
  for (const c of candidates) {
    if (c.dist >= threshold) {
      fgSumR += c.r;
      fgSumG += c.g;
      fgSumB += c.b;
      fgCount++;
    }
  }

  const bgLuminance = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
  const fgColor =
    fgCount >= 2
      ? rgbToHex(fgSumR / fgCount, fgSumG / fgCount, fgSumB / fgCount)
      : bgLuminance < 128
        ? '#ffffff'
        : '#111827';

  return {
    fgColor,
    bgColor: rgbToHex(bgR, bgG, bgB),
    bgComplex: overlapsImage || hasGradientOrTexture,
  };
}

function itemBounds(item: RawMappedItem): {
  left: number;
  top: number;
  right: number;
  bottom: number;
} {
  const rad = (item.angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const upX = sin;
  const upY = -cos;
  const ascent = item.fontSizePts * item.ascentRatio;
  const descent = item.fontSizePts * item.descentRatio;

  const corners = [
    { x: item.bx + upX * ascent, y: item.by + upY * ascent },
    { x: item.endX + upX * ascent, y: item.endY + upY * ascent },
    { x: item.bx - upX * descent, y: item.by - upY * descent },
    { x: item.endX - upX * descent, y: item.endY - upY * descent },
  ];

  const xs = corners.map((c) => c.x);
  const ys = corners.map((c) => c.y);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}

async function detectPageImageRegions(
  page: PDFPageProxy,
  viewportTransform: number[],
  visW: number,
  visH: number
): Promise<{ hasImages: boolean; imageBoxes: NormBox[] }> {
  const imageBoxes: NormBox[] = [];
  let hasImages = false;
  try {
    const pdfjs = await import('pdfjs-dist');
    const ops = await page.getOperatorList();
    const OPS = pdfjs.OPS;
    const ctmStack: [number, number, number, number, number, number][] = [];
    let ctm: [number, number, number, number, number, number] = [1, 0, 0, 1, 0, 0];

    for (let i = 0; i < ops.fnArray.length; i++) {
      const fn = ops.fnArray[i];
      const args = ops.argsArray[i] as number[] | undefined;

      if (fn === OPS.save) {
        ctmStack.push([...ctm]);
      } else if (fn === OPS.restore) {
        const prev = ctmStack.pop();
        if (prev) ctm = prev;
      } else if (fn === OPS.transform && Array.isArray(args) && args.length >= 6) {
        ctm = multiplyMatrices(ctm, args);
      } else if (
        fn === OPS.paintImageXObject ||
        fn === OPS.paintInlineImageXObject ||
        fn === OPS.paintImageXObjectRepeat ||
        fn === OPS.paintImageMaskXObject
      ) {
        hasImages = true;
        const m = multiplyMatrices(viewportTransform, ctm);
        // Unit square [0..1]x[0..1] in image space mapped through CTM -> viewport
        const corners = [
          { x: m[4], y: m[5] },
          { x: m[0] + m[4], y: m[1] + m[5] },
          { x: m[2] + m[4], y: m[3] + m[5] },
          { x: m[0] + m[2] + m[4], y: m[1] + m[3] + m[5] },
        ];
        const minX = clampUnit(Math.min(...corners.map((c) => c.x)) / visW);
        const maxX = clampUnit(Math.max(...corners.map((c) => c.x)) / visW);
        const minY = clampUnit(Math.min(...corners.map((c) => c.y)) / visH);
        const maxY = clampUnit(Math.max(...corners.map((c) => c.y)) / visH);
        if (maxX - minX > 0.01 && maxY - minY > 0.01) {
          imageBoxes.push({ x: minX, y: minY, w: maxX - minX, h: maxY - minY });
        }
      }
    }
  } catch {
    // Non-fatal fallback
  }
  return { hasImages, imageBoxes };
}

/**
 * Extracts selectable line/cell-level text blocks from a PDF.js page with full
 * typography metadata, baseline geometry, neighbor-aware available width,
 * and background complexity classification.
 */
export async function extractPageTextBlocks(
  page: PDFPageProxy,
  rotationDelta: PageRotation,
  renderedCanvas: HTMLCanvasElement | null,
  streamEditableStrings?: Set<string>,
  streamMetaByText?: Map<string, StreamTextBlockMeta>
): Promise<PageTextExtractionResult> {
  const finalRot = normalizeRotation(page.rotate + rotationDelta);
  const viewport = page.getViewport({ scale: 1, rotation: finalRot });
  const visW = Math.max(1, viewport.width);
  const visH = Math.max(1, viewport.height);

  const [textContent, imageInfo] = await Promise.all([
    page.getTextContent({ includeMarkedContent: false }),
    detectPageImageRegions(page, viewport.transform, visW, visH),
  ]);

  const styles = (textContent.styles ?? {}) as Record<
    string,
    { fontFamily?: string; ascent?: number; descent?: number }
  >;

  const rawItems: RawMappedItem[] = [];
  for (const item of textContent.items) {
    if (!('str' in item) || !item.str || item.str.trim().length === 0) continue;
    const m = multiplyMatrices(viewport.transform, item.transform);
    const bx = m[4];
    const by = m[5];
    const angleRad = Math.atan2(m[1], m[0]);
    const angleDeg = Math.round((angleRad * 180) / Math.PI);
    const fontSizePts = Math.max(
      6,
      Math.min(120, Math.hypot(m[2], m[3]) || Math.hypot(m[0], m[1]) || item.height || 12)
    );
    const widthPts = Math.max(2, Math.abs(item.width || 0));
    const endX = bx + Math.cos(angleRad) * widthPts;
    const endY = by + Math.sin(angleRad) * widthPts;
    const style = styles[item.fontName] ?? {};
    const ascentRatio =
      typeof style.ascent === 'number' && style.ascent > 0.3 && style.ascent < 1.3
        ? style.ascent
        : 0.88;
    const descentRatio =
      typeof style.descent === 'number' && Math.abs(style.descent) > 0.05 && Math.abs(style.descent) < 0.6
        ? Math.abs(style.descent)
        : 0.22;

    rawItems.push({
      text: item.str,
      bx,
      by,
      endX,
      endY,
      widthPts,
      fontSizePts,
      angleDeg,
      rawFontName: item.fontName || style.fontFamily || 'Helvetica',
      pdfFontKey: item.fontName || '',
      fontFamilyHint: `${item.fontName || ''} ${style.fontFamily || ''}`,
      ascentRatio,
      descentRatio,
      transform: m,
    });
  }

  if (rawItems.length === 0) {
    return {
      blocks: [],
      isLikelyScanned: imageInfo.hasImages || renderedCanvas !== null,
      hasImages: imageInfo.hasImages,
    };
  }

  // Group items by angle bucket -> reading order -> line/cell threshold
  const angleBucket = (deg: number) => Math.round((((deg % 360) + 360) % 360) / 15) * 15;
  const sorted = [...rawItems].sort((a, b) => {
    const ba = angleBucket(a.angleDeg);
    const bb = angleBucket(b.angleDeg);
    if (ba !== bb) return ba - bb;
    if (Math.abs(ba % 180) < 20) {
      if (Math.abs(a.by - b.by) > Math.min(a.fontSizePts, b.fontSizePts) * 0.45) {
        return a.by - b.by;
      }
      return a.bx - b.bx;
    }
    if (Math.abs(a.bx - b.bx) > Math.min(a.fontSizePts, b.fontSizePts) * 0.45) {
      return a.bx - b.bx;
    }
    return a.by - b.by;
  });

  const groups: RawMappedItem[][] = [];
  for (const item of sorted) {
    const lastGroup = groups[groups.length - 1];
    if (!lastGroup) {
      groups.push([item]);
      continue;
    }
    const prev = lastGroup[lastGroup.length - 1];
    const angleDiff = Math.abs(
      ((((item.angleDeg - prev.angleDeg) % 360) + 540) % 360) - 180
    );
    const sizeRatio =
      Math.abs(item.fontSizePts - prev.fontSizePts) /
      Math.max(item.fontSizePts, prev.fontSizePts);

    const rad = (prev.angleDeg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const dx = item.bx - prev.endX;
    const dy = item.by - prev.endY;
    const alongGap = dx * ux + dy * uy;
    const perpOffset = Math.abs(-dx * uy + dy * ux);

    const sameLine =
      angleDiff <= 8 &&
      sizeRatio <= 0.25 &&
      perpOffset <= prev.fontSizePts * 0.42 &&
      alongGap >= -prev.fontSizePts * 0.5 &&
      alongGap <= prev.fontSizePts * 1.45;

    if (sameLine) {
      lastGroup.push(item);
    } else {
      groups.push([item]);
    }
  }

  const blocks: DetectedPdfTextBlock[] = [];
  for (let idx = 0; idx < groups.length; idx++) {
    const items = groups[idx];
    let combinedText = '';
    for (let k = 0; k < items.length; k++) {
      const cur = items[k];
      if (k > 0) {
        const prev = items[k - 1];
        const rad = (prev.angleDeg * Math.PI) / 180;
        const gap =
          (cur.bx - prev.endX) * Math.cos(rad) + (cur.by - prev.endY) * Math.sin(rad);
        if (
          gap > prev.fontSizePts * 0.16 &&
          !combinedText.endsWith(' ') &&
          !cur.text.startsWith(' ')
        ) {
          combinedText += ' ';
        }
      }
      combinedText += cur.text;
    }

    const trimmed = combinedText.trim();
    if (!trimmed) continue;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const it of items) {
      const b = itemBounds(it);
      minX = Math.min(minX, b.left);
      minY = Math.min(minY, b.top);
      maxX = Math.max(maxX, b.right);
      maxY = Math.max(maxY, b.bottom);
    }

    const normX = clampUnit(minX / visW);
    const normY = clampUnit(minY / visH);
    const normW = Math.max(0.015, Math.min(1 - normX, (maxX - minX) / visW));
    const normH = Math.max(0.012, Math.min(1 - normY, (maxY - minY) / visH));

    const dominant = items.reduce((best, cur) =>
      cur.text.length > best.text.length ? cur : best
    );
    const normText = trimmed.replace(/\s+/g, ' ').trim();
    const streamMeta = streamMetaByText?.get(normText);
    const resolvedDisplayName =
      streamMeta?.fontDetail?.baseFont || dominant.rawFontName;

    const fontInfo = classifyFont(
      resolvedDisplayName,
      dominant.fontFamilyHint,
      streamMeta
    );
    const colors = sampleRegionColors(
      renderedCanvas,
      normX,
      normY,
      normW,
      normH,
      imageInfo.imageBoxes
    );

    const isHorizontal = Math.abs(dominant.angleDeg) <= 2;
    const isStreamEditable = Boolean(
      isHorizontal &&
        (streamMeta ? streamMeta.streamEditable : streamEditableStrings?.has(normText))
    );

    const hasRtlChars = /[\u0590-\u08FF]/.test(trimmed);
    const writingDirection: WritingDirection =
      Math.abs(dominant.angleDeg) >= 45
        ? 'ttb'
        : hasRtlChars
          ? 'rtl'
          : 'ltr';

    const baselineY = clampUnit(items[0].by / visH);
    const baselineOffsetRatio = Math.max(
      0.5,
      Math.min(0.95, (items[0].by - minY) / Math.max(1, maxY - minY))
    );

    blocks.push({
      id: `blk-${page.pageNumber}-r${rotationDelta}-${idx}`,
      x: normX,
      y: normY,
      w: normW,
      h: normH,
      text: trimmed,
      fontSize: Math.round(dominant.fontSizePts * 10) / 10,
      rawFontName: resolvedDisplayName,
      pdfFontResourceName: streamMeta?.fontDetail?.resourceName,
      fontSubtype: streamMeta?.fontDetail?.subtype,
      fontEncoding: streamMeta?.fontDetail?.encoding,
      mappedFontFamily: fontInfo.mappedFontFamily,
      fontWeight: fontInfo.fontWeight,
      bold: fontInfo.bold,
      italic: fontInfo.italic,
      italicAngle: fontInfo.italicAngle,
      isEmbeddedOrSubsetFont:
        streamMeta?.fontDetail?.isCID
          ? true
          : isStreamEditable
            ? false
            : fontInfo.isEmbeddedOrSubsetFont,
      angleDeg: dominant.angleDeg,
      fgColor: colors.fgColor,
      bgColor: colors.bgColor,
      bgComplex: colors.bgComplex,
      streamEditable: isStreamEditable,
      supportedCharCodes: streamMeta?.fontDetail?.supportedCharCodes,
      fontWidths: streamMeta?.fontDetail?.widths,
      fontFirstChar: streamMeta?.fontDetail?.firstChar,
      fontMissingWidth: streamMeta?.fontDetail?.missingWidth,
      ascentRatio: dominant.ascentRatio,
      descentRatio: dominant.descentRatio,
      baselineY,
      baselineOffsetRatio,
      lineHeightRatio: 1.2,
      charSpacing: streamMeta?.charSpacing ?? 0,
      wordSpacing: streamMeta?.wordSpacing ?? 0,
      horizontalScale: streamMeta?.horizScale ?? 100,
      textRenderingMode: streamMeta?.renderingMode ?? 0,
      writingDirection,
      textAlign: 'left',
      textMatrix: dominant.transform,
      availableMaxW: normW,
      availableWidthPts: normW * visW,
      originalWidthPts: normW * visW,
      hasRightNeighbor: false,
    });
  }

  // Compute nearest right-neighbor limit per horizontal block so edits avoid colliding with right columns or margins
  const gutterNorm = 6 / visW;
  const defaultRightEdge = 0.95;
  for (let i = 0; i < blocks.length; i++) {
    const a = blocks[i];
    if (Math.abs(a.angleDeg) > 12) {
      a.availableMaxW = a.w;
      a.availableWidthPts = a.w * visW;
      continue;
    }
    let nearestRight = Math.max(defaultRightEdge, a.x + a.w);
    let hasNeighbor = false;
    const aTop = a.y + a.h * 0.18;
    const aBot = a.y + a.h * 0.82;

    for (let j = 0; j < blocks.length; j++) {
      if (i === j) continue;
      const b = blocks[j];
      if (b.x < a.x + a.w - 0.005) continue;
      const vertOverlap = b.y < aBot && b.y + b.h > aTop;
      if (vertOverlap && b.x - gutterNorm < nearestRight) {
        nearestRight = Math.max(a.x + a.w, b.x - gutterNorm);
        hasNeighbor = true;
      }
    }

    const maxW = Math.max(a.w, Math.min(1 - a.x, nearestRight - a.x));
    a.availableMaxW = maxW;
    a.availableWidthPts = maxW * visW;
    a.hasRightNeighbor = hasNeighbor;
  }

  return {
    blocks,
    isLikelyScanned: false,
    hasImages: imageInfo.hasImages,
  };
}
