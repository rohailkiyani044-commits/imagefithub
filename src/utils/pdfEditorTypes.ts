export type EditorToolMode =
  | 'select'
  | 'edit-text'
  | 'text'
  | 'highlight'
  | 'underline'
  | 'strikethrough'
  | 'draw'
  | 'marker'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'note'
  | 'whiteout';

export type PdfFontFamily = 'helvetica' | 'times' | 'courier';
export type TextAlign = 'left' | 'center' | 'right';
export type PageRotation = 0 | 90 | 180 | 270;
export type PageNumberPosition = 'bottom-center' | 'bottom-right' | 'bottom-left';
export type TextEditMethod = 'stream' | 'visual';
export type TextEditStyleMode = 'preserve' | 'customize';
export type TextEditFitMode = 'preserve-size' | 'fit-box';
export type WritingDirection = 'ltr' | 'rtl' | 'ttb';

export interface BaseAnnotation {
  id: string;
  color: string;
}

export interface PdfFontResourceDetail {
  resourceName: string;
  baseFont: string;
  subtype: string;
  encoding: string;
  isSubset: boolean;
  isCID: boolean;
  fontWeight: number;
  italicAngle: number;
  firstChar: number;
  lastChar: number;
  missingWidth: number;
  widths?: number[];
  supportedCharCodes?: number[];
}

export interface DetectedPdfTextBlock {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  fontSize: number;
  rawFontName: string;
  pdfFontResourceName?: string;
  fontSubtype?: string;
  fontEncoding?: string;
  mappedFontFamily: PdfFontFamily;
  fontWeight: number;
  bold: boolean;
  italic: boolean;
  italicAngle: number;
  isEmbeddedOrSubsetFont: boolean;
  angleDeg: number;
  fgColor: string;
  bgColor: string;
  bgComplex: boolean;
  streamEditable: boolean;
  streamMissingGlyphReason?: string;
  supportedCharCodes?: number[];
  fontWidths?: number[];
  fontFirstChar?: number;
  fontMissingWidth?: number;
  ascentRatio: number;
  descentRatio: number;
  baselineY: number;
  baselineOffsetRatio: number;
  lineHeightRatio: number;
  charSpacing: number;
  wordSpacing: number;
  horizontalScale: number;
  textRenderingMode: number;
  writingDirection: WritingDirection;
  textAlign: TextAlign;
  textMatrix: [number, number, number, number, number, number];
  availableMaxW: number;
  availableWidthPts: number;
  originalWidthPts: number;
  hasRightNeighbor: boolean;
}

export interface ExistingTextEditAnnotation extends BaseAnnotation {
  type: 'existing-text';
  blockId: string;
  origX: number;
  origY: number;
  origW: number;
  origH: number;
  origBaselineY: number;
  origAvailableMaxW: number;
  originalWidthPts: number;
  availableWidthPts: number;
  hasRightNeighbor: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  originalText: string;
  newText: string;
  rawFontName: string;
  pdfFontResourceName?: string;
  fontSubtype?: string;
  fontEncoding?: string;
  isEmbeddedOrSubsetFont: boolean;
  streamEligible: boolean;
  supportedCharCodes?: number[];
  fontWidths?: number[];
  fontFirstChar?: number;
  fontMissingWidth?: number;
  styleMode: TextEditStyleMode;
  fitMode: TextEditFitMode;
  userResizedBox?: boolean;
  fontFamily: PdfFontFamily;
  fontSize: number;
  fontWeight: number;
  bold: boolean;
  italic: boolean;
  italicAngle: number;
  align: TextAlign;
  bgColor: string;
  bgComplex: boolean;
  ascentRatio: number;
  descentRatio: number;
  baselineOffsetRatio: number;
  lineHeightRatio: number;
  charSpacing: number;
  wordSpacing: number;
  horizontalScale: number;
  textRenderingMode: number;
  writingDirection: WritingDirection;
  origFontFamily?: PdfFontFamily;
  origFontSize?: number;
  origBold?: boolean;
  origItalic?: boolean;
  origColor?: string;
  origAlign?: TextAlign;
  deleted: boolean;
  autoFit: boolean;
  rotationDeg: number;
}

export interface TextAnnotation extends BaseAnnotation {
  type: 'text';
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  fontSize: number;
  fontFamily: PdfFontFamily;
  bold: boolean;
  italic: boolean;
  align: TextAlign;
}

export interface HighlightAnnotation extends BaseAnnotation {
  type: 'highlight';
  x: number;
  y: number;
  w: number;
  h: number;
  strokeWidth: number;
  opacity: number;
}

export interface RectAnnotation extends BaseAnnotation {
  type: 'rect';
  x: number;
  y: number;
  w: number;
  h: number;
  strokeWidth: number;
  opacity: number;
}

export interface EllipseAnnotation extends BaseAnnotation {
  type: 'ellipse';
  x: number;
  y: number;
  w: number;
  h: number;
  strokeWidth: number;
  opacity: number;
}

export interface WhiteoutAnnotation extends BaseAnnotation {
  type: 'whiteout';
  x: number;
  y: number;
  w: number;
  h: number;
  strokeWidth: number;
  opacity: number;
}

export type BoxAnnotation =
  | HighlightAnnotation
  | RectAnnotation
  | EllipseAnnotation
  | WhiteoutAnnotation;

export interface UnderlineAnnotation extends BaseAnnotation {
  type: 'underline';
  x: number;
  y: number;
  w: number;
  strokeWidth: number;
}

export interface StrikethroughAnnotation extends BaseAnnotation {
  type: 'strikethrough';
  x: number;
  y: number;
  w: number;
  strokeWidth: number;
}

export interface LineAnnotation extends BaseAnnotation {
  type: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  strokeWidth: number;
}

export interface ArrowAnnotation extends BaseAnnotation {
  type: 'arrow';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  strokeWidth: number;
}

export interface DrawAnnotation extends BaseAnnotation {
  type: 'draw';
  points: Array<{ x: number; y: number }>;
  strokeWidth: number;
  mode?: 'pen' | 'marker';
  opacity?: number;
}

export interface NoteAnnotation extends BaseAnnotation {
  type: 'note';
  x: number;
  y: number;
  w: number;
  h: number;
  comment: string;
  author?: string;
}

export interface ImageAnnotation {
  id: string;
  type: 'image';
  assetId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export interface SignatureAnnotation {
  id: string;
  type: 'signature';
  assetId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export type PdfAnnotation =
  | ExistingTextEditAnnotation
  | TextAnnotation
  | HighlightAnnotation
  | RectAnnotation
  | EllipseAnnotation
  | WhiteoutAnnotation
  | UnderlineAnnotation
  | StrikethroughAnnotation
  | LineAnnotation
  | ArrowAnnotation
  | DrawAnnotation
  | NoteAnnotation
  | ImageAnnotation
  | SignatureAnnotation;

export interface EditorAsset {
  id: string;
  kind: 'signature' | 'image';
  name: string;
  dataUrl: string;
  mimeType: string;
  naturalWidth: number;
  naturalHeight: number;
}

export interface EditorPageState {
  id: string;
  sourcePageIndex: number; // 0-based index into uploaded source PDF; -1 for inserted blank pages
  rotationDelta: PageRotation; // additional CW rotation in degrees (0, 90, 180, 270)
  blankWidthPts?: number;
  blankHeightPts?: number;
  annotations: PdfAnnotation[];
}

export interface PageNumbersConfig {
  enabled: boolean;
  startNumber: number;
  position: PageNumberPosition;
}

export interface EditorDocumentSnapshot {
  pages: EditorPageState[];
  pageNumbers: PageNumbersConfig;
}

export interface PageDimensions {
  width: number;
  height: number;
  intrinsicRotation: PageRotation;
}

export interface ExistingTextFitInfo {
  measuredWidthPts: number;
  originalWidthPts: number;
  availableWidthPts: number;
  fitsOriginalBox: boolean;
  fitsAvailableLine: boolean;
  overflowsAvailableLine: boolean;
  recommendedFitFontSize: number;
  cannotFitReadable: boolean;
  missingSubsetGlyphs: boolean;
}

export const READABLE_MIN_FONT_SIZE = 7.5;

export function normalizeRotation(deg: number): PageRotation {
  const m = ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
  if (m === 90 || m === 180 || m === 270) return m;
  return 0;
}

export function clampUnit(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export function createAnnotationId(prefix = 'ann'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

let measureCtx: CanvasRenderingContext2D | null = null;

function getMeasureCtx(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!measureCtx) {
    const canvas = document.createElement('canvas');
    measureCtx = canvas.getContext('2d');
  }
  return measureCtx;
}

/**
 * Checks whether a replacement string uses only WinAnsi characters present
 * in the original single-byte PDF font (if `supportedCharCodes` is known).
 */
export function hasAllSupportedStreamGlyphs(
  text: string,
  supportedCharCodes?: number[]
): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 10 || code === 13) continue;
    if (code < 0x20 || code > 0xff) {
      return false;
    }
    if (supportedCharCodes && supportedCharCodes.length > 0) {
      if (code !== 32 && !supportedCharCodes.includes(code)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Estimates single-line text width in PDF points, prioritizing exact PDF `/Widths`
 * font metrics when available, with calibrated fallback for standard PDF fonts.
 */
export function estimateTextWidthPts(
  text: string,
  opts: {
    fontFamily: PdfFontFamily;
    fontSize: number;
    bold?: boolean;
    italic?: boolean;
    charSpacing?: number;
    wordSpacing?: number;
    horizontalScale?: number;
    fontWidths?: number[];
    fontFirstChar?: number;
    fontMissingWidth?: number;
  }
): number {
  if (!text) return 0;
  const line = text.split('\n')[0] || '';
  const size = Math.max(4, opts.fontSize);
  const hScale = (opts.horizontalScale ?? 100) / 100;
  const tc = opts.charSpacing ?? 0;
  const tw = opts.wordSpacing ?? 0;

  let baseWidth = 0;

  if (opts.fontWidths && opts.fontWidths.length > 0 && typeof opts.fontFirstChar === 'number') {
    const first = opts.fontFirstChar;
    const fallbackW = opts.fontMissingWidth || 500;
    for (let i = 0; i < line.length; i++) {
      const code = line.charCodeAt(i);
      const idx = code - first;
      const glyphW =
        idx >= 0 && idx < opts.fontWidths.length && opts.fontWidths[idx] > 0
          ? opts.fontWidths[idx]
          : fallbackW;
      baseWidth += (glyphW / 1000) * size;
    }
  } else {
    const ctx = getMeasureCtx();
    if (ctx) {
      const cssFont =
        opts.fontFamily === 'times'
          ? 'Georgia, "Times New Roman", serif'
          : opts.fontFamily === 'courier'
            ? '"Courier New", Courier, monospace'
            : 'Helvetica, Arial, sans-serif';
      ctx.font = `${opts.italic ? 'italic ' : ''}${opts.bold ? '700 ' : '400 '}${size}px ${cssFont}`;
      baseWidth = ctx.measureText(line).width;
    } else {
      const avgFactor =
        opts.fontFamily === 'courier'
          ? 0.6
          : opts.bold
            ? 0.56
            : 0.52;
      baseWidth = line.length * size * avgFactor;
    }
  }

  let extra = 0;
  for (let i = 0; i < line.length; i++) {
    extra += tc;
    if (line[i] === ' ') extra += tw;
  }

  return Math.max(0, baseWidth * hScale + extra);
}

export function assessExistingTextFit(
  edit: ExistingTextEditAnnotation
): ExistingTextFitInfo {
  const firstLine = (edit.newText || '').split('\n')[0] || '';
  const measuredWidthPts = estimateTextWidthPts(firstLine, {
    fontFamily: edit.fontFamily,
    fontSize: edit.fontSize,
    bold: edit.bold,
    italic: edit.italic,
    charSpacing: edit.charSpacing,
    wordSpacing: edit.wordSpacing,
    horizontalScale: edit.horizontalScale,
    fontWidths: edit.fontWidths,
    fontFirstChar: edit.fontFirstChar,
    fontMissingWidth: edit.fontMissingWidth,
  });

  const origW = Math.max(8, edit.originalWidthPts || 20);
  const availW = Math.max(origW, edit.availableWidthPts || origW);
  const missingSubsetGlyphs =
    !edit.deleted &&
    edit.streamEligible &&
    !hasAllSupportedStreamGlyphs(edit.newText, edit.supportedCharCodes);

  const fitsOriginalBox = measuredWidthPts <= origW * 1.04;
  const fitsAvailableLine = measuredWidthPts <= availW * 1.01;
  const overflowsAvailableLine = !edit.deleted && !fitsAvailableLine;

  const targetBoxPts = edit.userResizedBox
    ? (edit.w / Math.max(0.001, edit.origW)) * origW
    : availW;

  let recommendedFitFontSize = edit.fontSize;
  if (measuredWidthPts > targetBoxPts && measuredWidthPts > 0) {
    const ratio = targetBoxPts / measuredWidthPts;
    recommendedFitFontSize = Math.max(
      READABLE_MIN_FONT_SIZE,
      Math.floor(edit.fontSize * ratio * 10) / 10
    );
  }
  const atMinWidth = estimateTextWidthPts(firstLine, {
    fontFamily: edit.fontFamily,
    fontSize: READABLE_MIN_FONT_SIZE,
    bold: edit.bold,
    italic: edit.italic,
    charSpacing: edit.charSpacing,
    wordSpacing: edit.wordSpacing,
    horizontalScale: edit.horizontalScale,
    fontWidths: edit.fontWidths,
    fontFirstChar: edit.fontFirstChar,
    fontMissingWidth: edit.fontMissingWidth,
  });

  return {
    measuredWidthPts,
    originalWidthPts: origW,
    availableWidthPts: availW,
    fitsOriginalBox,
    fitsAvailableLine,
    overflowsAvailableLine,
    recommendedFitFontSize,
    cannotFitReadable: !edit.deleted && atMinWidth > targetBoxPts * 1.04,
    missingSubsetGlyphs,
  };
}

export function resolveExistingTextEditMethod(
  ann: ExistingTextEditAnnotation
): TextEditMethod {
  if (
    !ann.streamEligible ||
    Math.abs(ann.rotationDeg) > 2 ||
    ann.styleMode === 'customize' ||
    ann.fitMode === 'fit-box' ||
    ann.userResizedBox ||
    Math.abs(ann.x - ann.origX) > 0.002 ||
    Math.abs(ann.y - ann.origY) > 0.002
  ) {
    return 'visual';
  }
  if (ann.deleted) {
    return 'stream';
  }
  if (!hasAllSupportedStreamGlyphs(ann.newText, ann.supportedCharCodes)) {
    return 'visual';
  }
  const origAlign = ann.origAlign ?? 'left';
  const styleChanged =
    (ann.origFontFamily && ann.fontFamily !== ann.origFontFamily) ||
    (typeof ann.origFontSize === 'number' &&
      Math.abs(ann.fontSize - ann.origFontSize) > 0.5) ||
    (typeof ann.origBold === 'boolean' && ann.bold !== ann.origBold) ||
    (typeof ann.origItalic === 'boolean' && ann.italic !== ann.origItalic) ||
    (ann.origColor &&
      ann.color.toLowerCase() !== ann.origColor.toLowerCase()) ||
    ann.align !== origAlign;
  if (ann.newText.includes('\n') || styleChanged) {
    return 'visual';
  }
  return 'stream';
}

function rotateRectBox(
  rect: { x: number; y: number; w: number; h: number },
  direction: 'cw' | 'ccw'
): { x: number; y: number; w: number; h: number } {
  const rotated =
    direction === 'cw'
      ? { x: 1 - (rect.y + rect.h), y: rect.x, w: rect.h, h: rect.w }
      : { x: rect.y, y: 1 - (rect.x + rect.w), w: rect.h, h: rect.w };

  return {
    x: Math.max(0, Math.min(0.98, rotated.x)),
    y: Math.max(0, Math.min(0.98, rotated.y)),
    w: Math.max(0.02, Math.min(1, rotated.w)),
    h: Math.max(0.02, Math.min(1, rotated.h)),
  };
}

/**
 * Rotates normalized visual annotation coordinates [0..1] when the user
 * rotates an already-annotated page by +90° clockwise or -90° counter-clockwise.
 */
export function rotateAnnotationNormalized(
  ann: PdfAnnotation,
  direction: 'cw' | 'ccw'
): PdfAnnotation {
  const rotPt = (x: number, y: number) =>
    direction === 'cw' ? { x: 1 - y, y: x } : { x: y, y: 1 - x };

  if (ann.type === 'line' || ann.type === 'arrow') {
    const p1 = rotPt(ann.x1, ann.y1);
    const p2 = rotPt(ann.x2, ann.y2);
    return { ...ann, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  }

  if (ann.type === 'draw') {
    return {
      ...ann,
      points: ann.points.map((pt) => rotPt(pt.x, pt.y)),
    };
  }

  if (ann.type === 'underline' || ann.type === 'strikethrough') {
    const p = rotPt(ann.x + ann.w / 2, ann.y);
    return {
      ...ann,
      x: Math.max(0, Math.min(1 - ann.w, p.x - ann.w / 2)),
      y: Math.max(0.02, Math.min(0.98, p.y)),
    };
  }

  if (ann.type === 'existing-text') {
    const nextBox = rotateRectBox({ x: ann.x, y: ann.y, w: ann.w, h: ann.h }, direction);
    const nextOrig = rotateRectBox(
      { x: ann.origX, y: ann.origY, w: ann.origW, h: ann.origH },
      direction
    );
    const rotBaseline = rotPt(ann.origX, ann.origBaselineY);
    return {
      ...ann,
      ...nextBox,
      origX: nextOrig.x,
      origY: nextOrig.y,
      origW: nextOrig.w,
      origH: nextOrig.h,
      origBaselineY: rotBaseline.y,
      rotationDeg: normalizeRotation(
        ann.rotationDeg + (direction === 'cw' ? 90 : 270)
      ),
    };
  }

  const rotatedRect = rotateRectBox({ x: ann.x, y: ann.y, w: ann.w, h: ann.h }, direction);

  return {
    ...ann,
    x: rotatedRect.x,
    y: rotatedRect.y,
    w: rotatedRect.w,
    h: rotatedRect.h,
  };
}
