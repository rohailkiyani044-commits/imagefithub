export type EditorToolMode =
  | 'select'
  | 'text'
  | 'highlight'
  | 'underline'
  | 'draw'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'whiteout';

export type PdfFontFamily = 'helvetica' | 'times' | 'courier';
export type TextAlign = 'left' | 'center' | 'right';
export type PageRotation = 0 | 90 | 180 | 270;
export type PageNumberPosition = 'bottom-center' | 'bottom-right' | 'bottom-left';

export interface BaseAnnotation {
  id: string;
  color: string;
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
  | TextAnnotation
  | HighlightAnnotation
  | RectAnnotation
  | EllipseAnnotation
  | WhiteoutAnnotation
  | UnderlineAnnotation
  | LineAnnotation
  | ArrowAnnotation
  | DrawAnnotation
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
  sourcePageIndex: number; // 0-based index into uploaded source PDF
  rotationDelta: PageRotation; // additional CW rotation in degrees (0, 90, 180, 270)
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
  width: number; // visible width in PDF points after intrinsic + delta rotation
  height: number; // visible height in PDF points after intrinsic + delta rotation
  intrinsicRotation: PageRotation;
}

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

  if (ann.type === 'underline') {
    const p = rotPt(ann.x + ann.w / 2, ann.y);
    return {
      ...ann,
      x: Math.max(0, Math.min(1 - ann.w, p.x - ann.w / 2)),
      y: Math.max(0.02, Math.min(0.98, p.y)),
    };
  }

  const rotatedRect =
    direction === 'cw'
      ? { x: 1 - (ann.y + ann.h), y: ann.x, w: ann.h, h: ann.w }
      : { x: ann.y, y: 1 - (ann.x + ann.w), w: ann.h, h: ann.w };

  return {
    ...ann,
    x: Math.max(0, Math.min(0.98, rotatedRect.x)),
    y: Math.max(0, Math.min(0.98, rotatedRect.y)),
    w: Math.max(0.02, Math.min(1, rotatedRect.w)),
    h: Math.max(0.02, Math.min(1, rotatedRect.h)),
  };
}
