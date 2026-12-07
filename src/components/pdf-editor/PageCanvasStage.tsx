import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, MessageSquareText, Pencil, Trash2 } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type {
  DetectedPdfTextBlock,
  DrawAnnotation,
  EditorAsset,
  EditorPageState,
  EditorToolMode,
  ExistingTextEditAnnotation,
  PageNumbersConfig,
  PdfAnnotation,
} from '../../utils/pdfEditorTypes';
import {
  assessExistingTextFit,
  clampUnit,
  createAnnotationId,
  normalizeRotation,
} from '../../utils/pdfEditorTypes';
import {
  inspectSourcePageStream,
  type PageStreamInspection,
} from '../../utils/pdfContentStreamEdit';
import { extractPageTextBlocks } from '../../utils/pdfTextExtractor';

export interface PageAnalysisInfo {
  blocks: DetectedPdfTextBlock[];
  isLikelyScanned: boolean;
  hasImages: boolean;
  hasSubsetFonts: boolean;
  baseFonts: string[];
  pageWidthPts: number;
  pageHeightPts: number;
}

interface PageCanvasStageProps {
  pdfDoc: PDFDocumentProxy;
  sourceBytes: Uint8Array;
  pageState: EditorPageState;
  pageIndex: number;
  assets: Record<string, EditorAsset>;
  activeTool: EditorToolMode;
  selectedId: string | null;
  editingTextId: string | null;
  zoomMode: number | 'fit-width' | 'fit-page';
  defaultColor: string;
  defaultStrokeWidth: number;
  defaultFontSize: number;
  defaultHighlightOpacity: number;
  pageNumbers: PageNumbersConfig;
  detectedBlocks: DetectedPdfTextBlock[];
  onPageAnalyzed: (pageKey: string, info: PageAnalysisInfo) => void;
  onSelectAnnotation: (id: string | null) => void;
  onStartEditText: (id: string | null) => void;
  onToolUsedReturnToSelect: () => void;
  onCreateAnnotation: (ann: PdfAnnotation, openTextEditor?: boolean) => void;
  onUpdateAnnotationLive: (ann: PdfAnnotation, commitHistory: boolean) => void;
  onDeleteAnnotation: (id: string) => void;
  onEffectiveScaleChange?: (effectiveZoomPercent: number) => void;
  isMobileViewport?: boolean;
  onPinchZoomChange?: (zoomPercent: number) => void;
}

type InteractionState =
  | {
      mode: 'create-box';
      startX: number;
      startY: number;
      curX: number;
      curY: number;
      tool: 'highlight' | 'rect' | 'ellipse' | 'whiteout';
    }
  | {
      mode: 'create-line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      tool: 'line' | 'arrow' | 'underline' | 'strikethrough';
    }
  | {
      mode: 'create-draw';
      ann: DrawAnnotation;
    }
  | {
      mode: 'move';
      id: string;
      startX: number;
      startY: number;
      origin: PdfAnnotation;
      moved: boolean;
    }
  | {
      mode: 'resize-box';
      id: string;
      handle: 'nw' | 'ne' | 'sw' | 'se';
      startX: number;
      startY: number;
      origin: Extract<
        PdfAnnotation,
        { x: number; y: number; w: number; h: number }
      >;
    }
  | {
      mode: 'resize-line';
      id: string;
      end: 'p1' | 'p2';
      startX: number;
      startY: number;
      origin: Extract<
        PdfAnnotation,
        { type: 'line' | 'arrow' | 'underline' | 'strikethrough' }
      >;
    };

function fontCssFamily(family: 'helvetica' | 'times' | 'courier'): string {
  if (family === 'times') return 'Georgia, "Times New Roman", serif';
  if (family === 'courier') return '"Courier New", Courier, monospace';
  return 'Helvetica, Arial, sans-serif';
}

export function PageCanvasStage({
  pdfDoc,
  sourceBytes,
  pageState,
  pageIndex,
  assets,
  activeTool,
  selectedId,
  editingTextId,
  zoomMode,
  defaultColor,
  defaultStrokeWidth,
  defaultFontSize,
  defaultHighlightOpacity,
  pageNumbers,
  detectedBlocks,
  onPageAnalyzed,
  onSelectAnnotation,
  onStartEditText,
  onToolUsedReturnToSelect,
  onCreateAnnotation,
  onUpdateAnnotationLive,
  onDeleteAnnotation,
  onEffectiveScaleChange,
  isMobileViewport = false,
  onPinchZoomChange,
}: PageCanvasStageProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const lastEditedAnnRef = useRef<PdfAnnotation | null>(null);
  const streamCacheRef = useRef<Map<number, PageStreamInspection>>(new Map());
  const pinchStateRef = useRef<{ dist: number; startScale: number } | null>(null);

  const [containerSize, setContainerSize] = useState({ w: 760, h: 680 });
  const [pageSizePts, setPageSizePts] = useState<{ w: number; h: number }>({
    w: pageState.blankWidthPts || 612,
    h: pageState.blankHeightPts || 792,
  });
  const [rendering, setRendering] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [interaction, setInteraction] = useState<InteractionState | null>(null);
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);

  useEffect(() => {
    setFocusedBlockId(null);
  }, [pageState.id, pageState.rotationDelta, activeTool]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const updateSize = () => {
      if (el.clientWidth > 0) {
        setContainerSize({
          w: el.clientWidth,
          h: el.clientHeight > 0 ? el.clientHeight : 680,
        });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const computedScale = (() => {
    const availW = Math.max(240, containerSize.w - 32);
    const availH = Math.max(300, containerSize.h - 32);
    if (zoomMode === 'fit-width') {
      return Math.max(0.35, Math.min(2.2, availW / Math.max(1, pageSizePts.w)));
    }
    if (zoomMode === 'fit-page') {
      return Math.max(
        0.35,
        Math.min(2.2, Math.min(availW / Math.max(1, pageSizePts.w), availH / Math.max(1, pageSizePts.h)))
      );
    }
    return Math.max(0.35, Math.min(2.5, zoomMode / 100));
  })();

  useEffect(() => {
    onEffectiveScaleChange?.(Math.round(computedScale * 100));
  }, [computedScale, onEffectiveScaleChange]);

  useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;
    const pageKey = `${pageState.sourcePageIndex}:${pageState.rotationDelta}`;

    async function renderActivePage() {
      setRendering(true);
      setRenderError(null);

      // Handle inserted blank page cleanly without touching source pdfDoc
      if (pageState.sourcePageIndex < 0) {
        const bw = pageState.blankWidthPts || 612;
        const bh = pageState.blankHeightPts || 792;
        const swapped = pageState.rotationDelta === 90 || pageState.rotationDelta === 270;
        const visW = swapped ? bh : bw;
        const visH = swapped ? bw : bh;

        setPageSizePts({ w: visW, h: visH });
        const canvas = canvasRef.current;
        if (canvas && !cancelled) {
          const dpr =
            typeof window !== 'undefined'
              ? Math.min(window.devicePixelRatio || 1, 2)
              : 1;
          canvas.width = Math.max(1, Math.floor(visW * computedScale * dpr));
          canvas.height = Math.max(1, Math.floor(visH * computedScale * dpr));
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
        }
        if (!cancelled) {
          onPageAnalyzed(pageKey, {
            blocks: [],
            isLikelyScanned: false,
            hasImages: false,
            hasSubsetFonts: false,
            baseFonts: [],
            pageWidthPts: visW,
            pageHeightPts: visH,
          });
          setRendering(false);
        }
        return;
      }

      try {
        const page = await pdfDoc.getPage(pageState.sourcePageIndex + 1);
        if (cancelled) return;
        const rot = normalizeRotation(page.rotate + pageState.rotationDelta);
        const unscaled = page.getViewport({ scale: 1, rotation: rot });
        if (!cancelled) {
          setPageSizePts((prev) =>
            Math.abs(prev.w - unscaled.width) < 0.5 &&
            Math.abs(prev.h - unscaled.height) < 0.5
              ? prev
              : { w: unscaled.width, h: unscaled.height }
          );
        }

        const availW = Math.max(240, containerSize.w - 32);
        const availH = Math.max(300, containerSize.h - 32);
        const scale =
          zoomMode === 'fit-width'
            ? Math.max(0.35, Math.min(2.2, availW / Math.max(1, unscaled.width)))
            : zoomMode === 'fit-page'
              ? Math.max(
                  0.35,
                  Math.min(
                    2.2,
                    Math.min(
                      availW / Math.max(1, unscaled.width),
                      availH / Math.max(1, unscaled.height)
                    )
                  )
                )
              : Math.max(0.35, Math.min(2.5, zoomMode / 100));

        const dpr =
          typeof window !== 'undefined'
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1;
        const viewport = page.getViewport({ scale: scale * dpr, rotation: rot });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx || cancelled) return;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({ canvas, canvasContext: ctx, viewport });
        await renderTask.promise;
        if (cancelled) return;

        let streamInfo = streamCacheRef.current.get(pageState.sourcePageIndex);
        if (!streamInfo) {
          streamInfo = await inspectSourcePageStream(
            sourceBytes,
            pageState.sourcePageIndex
          );
          if (!cancelled) {
            streamCacheRef.current.set(pageState.sourcePageIndex, streamInfo);
          }
        }

        const extracted = await extractPageTextBlocks(
          page,
          pageState.rotationDelta,
          canvas,
          streamInfo.editableStrings,
          streamInfo.streamMetaByText
        );

        if (!cancelled) {
          onPageAnalyzed(pageKey, {
            blocks: extracted.blocks,
            isLikelyScanned: extracted.isLikelyScanned,
            hasImages: extracted.hasImages,
            hasSubsetFonts: streamInfo.hasSubsetFonts,
            baseFonts: streamInfo.baseFonts,
            pageWidthPts: unscaled.width,
            pageHeightPts: unscaled.height,
          });
          setRendering(false);
        }
      } catch (err) {
        if (!cancelled) {
          const name = err instanceof Error ? err.name : '';
          if (name !== 'RenderingCancelledException') {
            setRenderError('Unable to render this PDF page.');
            setRendering(false);
          }
        }
      }
    }

    void renderActivePage();

    return () => {
      cancelled = true;
      try {
        renderTask?.cancel();
      } catch {
        // Ignore cancelled task cleanup
      }
    };
  }, [
    pdfDoc,
    sourceBytes,
    pageState.sourcePageIndex,
    pageState.rotationDelta,
    pageState.blankWidthPts,
    pageState.blankHeightPts,
    zoomMode,
    containerSize.w,
    containerSize.h,
    computedScale,
    onPageAnalyzed,
  ]);

  const displayW = Math.max(200, Math.round(pageSizePts.w * computedScale));
  const displayH = Math.max(200, Math.round(pageSizePts.h * computedScale));

  const editedBlockIds = new Set(
    pageState.annotations
      .filter((a): a is ExistingTextEditAnnotation => a.type === 'existing-text')
      .map((a) => a.blockId)
  );

  function activateBlockForEditing(block: DetectedPdfTextBlock, deleted = false) {
    const newEdit: ExistingTextEditAnnotation = {
      id: createAnnotationId('etxt'),
      type: 'existing-text',
      blockId: block.id,
      origX: block.x,
      origY: block.y,
      origW: block.w,
      origH: block.h,
      origBaselineY: block.baselineY,
      origAvailableMaxW: block.availableMaxW,
      originalWidthPts: block.originalWidthPts,
      availableWidthPts: block.availableWidthPts,
      hasRightNeighbor: block.hasRightNeighbor,
      x: block.x,
      y: block.y,
      w: Math.max(block.w, 0.06),
      h: Math.max(block.h, 0.024),
      originalText: block.text,
      newText: block.text,
      rawFontName: block.rawFontName,
      pdfFontResourceName: block.pdfFontResourceName,
      fontSubtype: block.fontSubtype,
      fontEncoding: block.fontEncoding,
      isEmbeddedOrSubsetFont: block.isEmbeddedOrSubsetFont,
      streamEligible: block.streamEditable,
      supportedCharCodes: block.supportedCharCodes,
      fontWidths: block.fontWidths,
      fontFirstChar: block.fontFirstChar,
      fontMissingWidth: block.fontMissingWidth,
      styleMode: 'preserve',
      fitMode: 'preserve-size',
      userResizedBox: false,
      fontFamily: block.mappedFontFamily,
      fontSize: block.fontSize,
      fontWeight: block.fontWeight,
      bold: block.bold,
      italic: block.italic,
      italicAngle: block.italicAngle,
      align: block.textAlign,
      color: block.fgColor,
      bgColor: block.bgColor,
      bgComplex: block.bgComplex,
      ascentRatio: block.ascentRatio,
      descentRatio: block.descentRatio,
      baselineOffsetRatio: block.baselineOffsetRatio,
      lineHeightRatio: block.lineHeightRatio,
      charSpacing: block.charSpacing,
      wordSpacing: block.wordSpacing,
      horizontalScale: block.horizontalScale,
      textRenderingMode: block.textRenderingMode,
      writingDirection: block.writingDirection,
      origFontFamily: block.mappedFontFamily,
      origFontSize: block.fontSize,
      origBold: block.bold,
      origItalic: block.italic,
      origColor: block.fgColor,
      origAlign: block.textAlign,
      deleted,
      autoFit: false,
      rotationDeg: block.angleDeg,
    };
    setFocusedBlockId(null);
    onCreateAnnotation(newEdit, !deleted);
  }

  function getNormPoint(e: React.PointerEvent): { x: number; y: number } {
    const el = overlayRef.current;
    if (!el) return { x: 0.5, y: 0.5 };
    const rect = el.getBoundingClientRect();
    return {
      x: clampUnit((e.clientX - rect.left) / Math.max(1, rect.width)),
      y: clampUnit((e.clientY - rect.top) / Math.max(1, rect.height)),
    };
  }

  function handleStagePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.target !== overlayRef.current) return;
    if (editingTextId) {
      onStartEditText(null);
    }
    setFocusedBlockId(null);
    const pt = getNormPoint(e);

    if (activeTool === 'select' || activeTool === 'edit-text' || activeTool === 'text' || activeTool === 'note') {
      if (activeTool === 'select' || activeTool === 'edit-text') {
        onSelectAnnotation(null);
      }
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);

    if (
      activeTool === 'highlight' ||
      activeTool === 'rect' ||
      activeTool === 'ellipse' ||
      activeTool === 'whiteout'
    ) {
      setInteraction({
        mode: 'create-box',
        startX: pt.x,
        startY: pt.y,
        curX: pt.x,
        curY: pt.y,
        tool: activeTool,
      });
    } else if (
      activeTool === 'line' ||
      activeTool === 'arrow' ||
      activeTool === 'underline' ||
      activeTool === 'strikethrough'
    ) {
      setInteraction({
        mode: 'create-line',
        x1: pt.x,
        y1: pt.y,
        x2: pt.x,
        y2: pt.y,
        tool: activeTool,
      });
    } else if (activeTool === 'draw' || activeTool === 'marker') {
      const isMarker = activeTool === 'marker';
      const newDraw: DrawAnnotation = {
        id: createAnnotationId(isMarker ? 'mrk' : 'draw'),
        type: 'draw',
        mode: isMarker ? 'marker' : 'pen',
        points: [pt],
        color:
          isMarker && defaultColor === '#111827' ? '#facc15' : defaultColor,
        strokeWidth: isMarker
          ? Math.max(8, defaultStrokeWidth * 3)
          : defaultStrokeWidth,
        opacity: isMarker ? 0.42 : 1,
      };
      setInteraction({ mode: 'create-draw', ann: newDraw });
    }
  }

  function handleStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interaction) return;
    const pt = getNormPoint(e);

    if (interaction.mode === 'create-box') {
      setInteraction({ ...interaction, curX: pt.x, curY: pt.y });
    } else if (interaction.mode === 'create-line') {
      const snapHorizontal =
        interaction.tool === 'underline' || interaction.tool === 'strikethrough';
      setInteraction({
        ...interaction,
        x2: pt.x,
        y2: snapHorizontal ? interaction.y1 : pt.y,
      });
    } else if (interaction.mode === 'create-draw') {
      const pts = interaction.ann.points;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) > 0.002) {
        setInteraction({
          ...interaction,
          ann: { ...interaction.ann, points: [...pts, pt] },
        });
      }
    } else if (interaction.mode === 'move') {
      const dx = pt.x - interaction.startX;
      const dy = pt.y - interaction.startY;
      const orig = interaction.origin;
      const distPx = Math.hypot(dx * displayW, dy * displayH);
      const moved = distPx >= 6 || interaction.moved;
      if (!moved) return;

      if (orig.type === 'line' || orig.type === 'arrow') {
        const minDx = -Math.min(orig.x1, orig.x2);
        const maxDx = 1 - Math.max(orig.x1, orig.x2);
        const minDy = -Math.min(orig.y1, orig.y2);
        const maxDy = 1 - Math.max(orig.y1, orig.y2);
        const cdx = Math.max(minDx, Math.min(maxDx, dx));
        const cdy = Math.max(minDy, Math.min(maxDy, dy));
        const nextAnn: PdfAnnotation = {
          ...orig,
          x1: orig.x1 + cdx,
          y1: orig.y1 + cdy,
          x2: orig.x2 + cdx,
          y2: orig.y2 + cdy,
        };
        lastEditedAnnRef.current = nextAnn;
        onUpdateAnnotationLive(nextAnn, false);
      } else if (orig.type === 'draw') {
        const xs = orig.points.map((p) => p.x);
        const ys = orig.points.map((p) => p.y);
        const minDx = -Math.min(...xs);
        const maxDx = 1 - Math.max(...xs);
        const minDy = -Math.min(...ys);
        const maxDy = 1 - Math.max(...ys);
        const cdx = Math.max(minDx, Math.min(maxDx, dx));
        const cdy = Math.max(minDy, Math.min(maxDy, dy));
        const nextAnn: PdfAnnotation = {
          ...orig,
          points: orig.points.map((p) => ({ x: p.x + cdx, y: p.y + cdy })),
        };
        lastEditedAnnRef.current = nextAnn;
        onUpdateAnnotationLive(nextAnn, false);
      } else if (orig.type === 'underline' || orig.type === 'strikethrough') {
        const nextAnn: PdfAnnotation = {
          ...orig,
          x: Math.max(0, Math.min(1 - orig.w, orig.x + dx)),
          y: Math.max(0.02, Math.min(0.98, orig.y + dy)),
        };
        lastEditedAnnRef.current = nextAnn;
        onUpdateAnnotationLive(nextAnn, false);
      } else {
        const nextAnn: PdfAnnotation = {
          ...orig,
          x: Math.max(0, Math.min(1 - orig.w, orig.x + dx)),
          y: Math.max(0, Math.min(1 - orig.h, orig.y + dy)),
        };
        lastEditedAnnRef.current = nextAnn;
        onUpdateAnnotationLive(nextAnn, false);
      }

      if (!interaction.moved) {
        setInteraction({ ...interaction, moved: true });
      }
    } else if (interaction.mode === 'resize-box') {
      const { origin, handle } = interaction;
      const minW = 0.03;
      const minH = 0.02;
      let left = origin.x;
      let top = origin.y;
      let right = origin.x + origin.w;
      let bottom = origin.y + origin.h;

      if (handle === 'nw' || handle === 'sw') {
        left = Math.min(right - minW, pt.x);
      }
      if (handle === 'ne' || handle === 'se') {
        right = Math.max(left + minW, pt.x);
      }
      if (handle === 'nw' || handle === 'ne') {
        top = Math.min(bottom - minH, pt.y);
      }
      if (handle === 'sw' || handle === 'se') {
        bottom = Math.max(top + minH, pt.y);
      }

      let w = Math.max(minW, right - left);
      let h = Math.max(minH, bottom - top);
      if (origin.type === 'signature' || origin.type === 'image') {
        const aspect = origin.w / Math.max(0.001, origin.h);
        const desiredH = w / Math.max(0.05, aspect);
        if (top + desiredH <= 1) {
          h = Math.max(minH, desiredH);
          if (handle === 'nw' || handle === 'ne') {
            top = Math.max(0, bottom - h);
          }
        }
      }

      const nextAnn: PdfAnnotation = {
        ...origin,
        x: clampUnit(left),
        y: clampUnit(top),
        w: Math.min(1 - left, w),
        h: Math.min(1 - top, h),
        ...(origin.type === 'existing-text' ? { userResizedBox: true } : {}),
      };
      lastEditedAnnRef.current = nextAnn;
      onUpdateAnnotationLive(nextAnn, false);
    } else if (interaction.mode === 'resize-line') {
      const { origin, end } = interaction;
      if (origin.type === 'underline' || origin.type === 'strikethrough') {
        const left = origin.x;
        const right = origin.x + origin.w;
        if (end === 'p1') {
          const newLeft = Math.min(right - 0.03, pt.x);
          const nextAnn: PdfAnnotation = {
            ...origin,
            x: newLeft,
            w: Math.max(0.03, right - newLeft),
          };
          lastEditedAnnRef.current = nextAnn;
          onUpdateAnnotationLive(nextAnn, false);
        } else {
          const newRight = Math.max(left + 0.03, pt.x);
          const nextAnn: PdfAnnotation = {
            ...origin,
            w: Math.min(1 - left, newRight - left),
          };
          lastEditedAnnRef.current = nextAnn;
          onUpdateAnnotationLive(nextAnn, false);
        }
      } else {
        const nextAnn: PdfAnnotation =
          end === 'p1'
            ? { ...origin, x1: pt.x, y1: pt.y }
            : { ...origin, x2: pt.x, y2: pt.y };
        lastEditedAnnRef.current = nextAnn;
        onUpdateAnnotationLive(nextAnn, false);
      }
    }
  }

  function handleStagePointerUp() {
    if (!interaction) return;

    if (interaction.mode === 'create-box') {
      const rawW = Math.abs(interaction.curX - interaction.startX);
      const rawH = Math.abs(interaction.curY - interaction.startY);
      const isTap = rawW < 0.02 && rawH < 0.02;
      const defaultW = interaction.tool === 'highlight' ? 0.28 : 0.22;
      const defaultH = interaction.tool === 'highlight' ? 0.036 : 0.14;
      const w = isTap ? defaultW : Math.max(0.03, rawW);
      const h = isTap ? defaultH : Math.max(0.02, rawH);
      const x = isTap
        ? Math.min(interaction.startX, 1 - w)
        : Math.min(interaction.startX, interaction.curX);
      const y = isTap
        ? Math.min(interaction.startY, 1 - h)
        : Math.min(interaction.startY, interaction.curY);

      onCreateAnnotation({
        id: createAnnotationId(interaction.tool),
        type: interaction.tool,
        x: clampUnit(x),
        y: clampUnit(y),
        w: Math.min(1 - x, w),
        h: Math.min(1 - y, h),
        color:
          interaction.tool === 'whiteout'
            ? '#ffffff'
            : interaction.tool === 'highlight' && defaultColor === '#111827'
              ? '#facc15'
              : defaultColor,
        strokeWidth: defaultStrokeWidth,
        opacity: interaction.tool === 'highlight' ? defaultHighlightOpacity : 1,
      });
      onToolUsedReturnToSelect();
    } else if (interaction.mode === 'create-line') {
      const len = Math.hypot(
        interaction.x2 - interaction.x1,
        interaction.y2 - interaction.y1
      );
      const isTap = len < 0.02;
      if (interaction.tool === 'underline' || interaction.tool === 'strikethrough') {
        const w = isTap ? 0.24 : Math.max(0.03, Math.abs(interaction.x2 - interaction.x1));
        const x = isTap
          ? Math.min(interaction.x1, 1 - w)
          : Math.min(interaction.x1, interaction.x2);
        onCreateAnnotation({
          id: createAnnotationId(
            interaction.tool === 'strikethrough' ? 'stk' : 'und'
          ),
          type: interaction.tool,
          x: clampUnit(x),
          y: clampUnit(interaction.y1),
          w: Math.min(1 - x, w),
          color:
            interaction.tool === 'strikethrough' && defaultColor === '#111827'
              ? '#dc2626'
              : defaultColor,
          strokeWidth: defaultStrokeWidth,
        });
      } else {
        const x2 = isTap ? Math.min(0.95, interaction.x1 + 0.22) : interaction.x2;
        const y2 = isTap ? interaction.y1 : interaction.y2;
        onCreateAnnotation({
          id: createAnnotationId(interaction.tool),
          type: interaction.tool,
          x1: interaction.x1,
          y1: interaction.y1,
          x2,
          y2,
          color: defaultColor,
          strokeWidth: defaultStrokeWidth,
        });
      }
      onToolUsedReturnToSelect();
    } else if (interaction.mode === 'create-draw') {
      if (interaction.ann.points.length >= 2) {
        onCreateAnnotation(interaction.ann);
      }
    } else if (interaction.mode === 'move') {
      if (interaction.moved && lastEditedAnnRef.current) {
        onUpdateAnnotationLive(lastEditedAnnRef.current, true);
      }
      lastEditedAnnRef.current = null;
    } else if (
      interaction.mode === 'resize-box' ||
      interaction.mode === 'resize-line'
    ) {
      if (lastEditedAnnRef.current) {
        onUpdateAnnotationLive(lastEditedAnnRef.current, true);
      }
      lastEditedAnnRef.current = null;
    }

    setInteraction(null);
  }

  function startMove(e: React.PointerEvent, ann: PdfAnnotation) {
    if (
      activeTool !== 'select' &&
      !(activeTool === 'edit-text' && ann.type === 'existing-text') &&
      editingTextId !== ann.id
    ) {
      return;
    }
    if (editingTextId === ann.id) return;
    e.stopPropagation();
    setFocusedBlockId(null);
    onSelectAnnotation(ann.id);
    const pt = getNormPoint(e);
    overlayRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      mode: 'move',
      id: ann.id,
      startX: pt.x,
      startY: pt.y,
      origin: ann,
      moved: false,
    });
  }

  function startBoxResize(
    e: React.PointerEvent,
    ann: Extract<PdfAnnotation, { x: number; y: number; w: number; h: number }>,
    handle: 'nw' | 'ne' | 'sw' | 'se'
  ) {
    e.stopPropagation();
    const pt = getNormPoint(e);
    overlayRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      mode: 'resize-box',
      id: ann.id,
      handle,
      startX: pt.x,
      startY: pt.y,
      origin: ann,
    });
  }

  function startLineResize(
    e: React.PointerEvent,
    ann: Extract<
      PdfAnnotation,
      { type: 'line' | 'arrow' | 'underline' | 'strikethrough' }
    >,
    end: 'p1' | 'p2'
  ) {
    e.stopPropagation();
    const pt = getNormPoint(e);
    overlayRef.current?.setPointerCapture(e.pointerId);
    setInteraction({
      mode: 'resize-line',
      id: ann.id,
      end,
      startX: pt.x,
      startY: pt.y,
      origin: ann,
    });
  }

  const cursorClass =
    activeTool === 'select'
      ? 'cursor-default'
      : activeTool === 'text' || activeTool === 'edit-text'
        ? 'cursor-text'
        : 'cursor-crosshair';

  const canInteractWithDetectedText =
    activeTool === 'edit-text' || activeTool === 'select';

  return (
    <div
      ref={scrollContainerRef}
      onTouchStart={(e) => {
        if (e.touches.length === 2 && onPinchZoomChange) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          if (d > 10) {
            pinchStateRef.current = {
              dist: d,
              startScale: computedScale * 100,
            };
          }
        }
      }}
      onTouchMove={(e) => {
        if (e.touches.length === 2 && pinchStateRef.current && onPinchZoomChange) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          if (d > 10) {
            const nextPct =
              pinchStateRef.current.startScale * (d / pinchStateRef.current.dist);
            onPinchZoomChange(Math.max(45, Math.min(220, Math.round(nextPct))));
          }
        }
      }}
      onTouchEnd={(e) => {
        if (e.touches.length < 2) {
          pinchStateRef.current = null;
        }
      }}
      className="flex-1 min-w-0 bg-zinc-100/90 border border-zinc-200 rounded-2xl p-2 sm:p-4 overflow-auto flex justify-center items-start min-h-[340px] sm:min-h-[460px] lg:max-h-[780px]"
    >
      <div
        className="relative bg-white shadow-md border border-zinc-200 select-none shrink-0"
        style={{ width: displayW, height: displayH }}
      >
        <canvas
          ref={canvasRef}
          className="block w-full h-full pointer-events-none"
        />

        {rendering && (
          <div className="absolute inset-0 bg-white/70 grid place-items-center z-30 pointer-events-none">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-sm">
              <LoaderCircle className="size-3.5 animate-spin text-brand" /> Rendering
              page…
            </div>
          </div>
        )}

        {renderError && (
          <div className="absolute inset-0 bg-white/95 grid place-items-center p-6 text-center z-40">
            <p className="text-sm font-medium text-red-600">{renderError}</p>
          </div>
        )}

        {/* Original text cover masks for active existing-text edits */}
        {pageState.annotations
          .filter((a): a is ExistingTextEditAnnotation => a.type === 'existing-text')
          .map((edit) => (
            <div
              key={`mask-${edit.id}`}
              aria-hidden="true"
              className="pointer-events-none absolute z-[1]"
              style={{
                left: `calc(${edit.origX * 100}% - 2px)`,
                top: `calc(${edit.origY * 100}% - 2px)`,
                width: `calc(${edit.origW * 100}% + 4px)`,
                height: `calc(${edit.origH * 100}% + 4px)`,
                backgroundColor: edit.bgColor || '#ffffff',
              }}
            />
          ))}

        {/* Vector SVG layer for freehand, marker, lines, arrows, underlines, strikethroughs */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-[2]"
          viewBox={`0 0 ${displayW} ${displayH}`}
        >
          <defs>
            {pageState.annotations
              .filter((a): a is Extract<PdfAnnotation, { type: 'arrow' }> => a.type === 'arrow')
              .map((a) => (
                <marker
                  key={`mk-${a.id}`}
                  id={`arrow-${a.id}`}
                  markerWidth="10"
                  markerHeight="10"
                  refX="8"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon points="0 0, 9 3.5, 0 7" fill={a.color} />
                </marker>
              ))}
          </defs>

          {pageState.annotations.map((ann) => {
            if (ann.type === 'draw' && ann.points.length >= 2) {
              const d = ann.points
                .map(
                  (p, i) =>
                    `${i === 0 ? 'M' : 'L'} ${(p.x * displayW).toFixed(1)} ${(p.y * displayH).toFixed(1)}`
                )
                .join(' ');
              return (
                <path
                  key={ann.id}
                  d={d}
                  fill="none"
                  stroke={ann.color}
                  strokeOpacity={ann.opacity ?? (ann.mode === 'marker' ? 0.42 : 1)}
                  strokeWidth={Math.max(1.5, ann.strokeWidth * computedScale)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            }
            if (ann.type === 'line' || ann.type === 'arrow') {
              return (
                <line
                  key={ann.id}
                  x1={ann.x1 * displayW}
                  y1={ann.y1 * displayH}
                  x2={ann.x2 * displayW}
                  y2={ann.y2 * displayH}
                  stroke={ann.color}
                  strokeWidth={Math.max(1.5, ann.strokeWidth * computedScale)}
                  strokeLinecap="round"
                  markerEnd={ann.type === 'arrow' ? `url(#arrow-${ann.id})` : undefined}
                />
              );
            }
            if (ann.type === 'underline' || ann.type === 'strikethrough') {
              return (
                <line
                  key={ann.id}
                  x1={ann.x * displayW}
                  y1={ann.y * displayH}
                  x2={(ann.x + ann.w) * displayW}
                  y2={ann.y * displayH}
                  stroke={ann.color}
                  strokeWidth={Math.max(1.5, ann.strokeWidth * computedScale)}
                  strokeLinecap="round"
                />
              );
            }
            return null;
          })}

          {interaction?.mode === 'create-draw' &&
            interaction.ann.points.length >= 2 && (
              <path
                d={interaction.ann.points
                  .map(
                    (p, i) =>
                      `${i === 0 ? 'M' : 'L'} ${(p.x * displayW).toFixed(1)} ${(p.y * displayH).toFixed(1)}`
                  )
                  .join(' ')}
                fill="none"
                stroke={interaction.ann.color}
                strokeOpacity={
                  interaction.ann.opacity ??
                  (interaction.ann.mode === 'marker' ? 0.42 : 1)
                }
                strokeWidth={Math.max(1.5, interaction.ann.strokeWidth * computedScale)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          {interaction?.mode === 'create-line' && (
            <line
              x1={interaction.x1 * displayW}
              y1={interaction.y1 * displayH}
              x2={interaction.x2 * displayW}
              y2={interaction.y2 * displayH}
              stroke={
                interaction.tool === 'strikethrough' && defaultColor === '#111827'
                  ? '#dc2626'
                  : defaultColor
              }
              strokeWidth={Math.max(1.5, defaultStrokeWidth * computedScale)}
              strokeDasharray={interaction.tool === 'arrow' ? undefined : '4 2'}
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Live Page Number Footer Preview */}
        {pageNumbers.enabled && (
          <div
            className="pointer-events-none absolute text-zinc-700 font-sans tabular-nums z-[3]"
            style={{
              bottom: `${(14 / Math.max(1, pageSizePts.h)) * 100}%`,
              left:
                pageNumbers.position === 'bottom-left'
                  ? `${(36 / Math.max(1, pageSizePts.w)) * 100}%`
                  : pageNumbers.position === 'bottom-center'
                    ? '50%'
                    : undefined,
              right:
                pageNumbers.position === 'bottom-right'
                  ? `${(36 / Math.max(1, pageSizePts.w)) * 100}%`
                  : undefined,
              transform:
                pageNumbers.position === 'bottom-center'
                  ? 'translateX(-50%)'
                  : undefined,
              fontSize: `${Math.max(9, 11 * computedScale)}px`,
            }}
          >
            {(pageNumbers.startNumber || 1) + pageIndex}
          </div>
        )}

        {/* Interactive Overlay Layer */}
        <div
          ref={overlayRef}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onClick={(e) => {
            if (e.target !== overlayRef.current) return;
            const el = overlayRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const pt = {
              x: clampUnit((e.clientX - rect.left) / Math.max(1, rect.width)),
              y: clampUnit((e.clientY - rect.top) / Math.max(1, rect.height)),
            };
            if (activeTool === 'text') {
              const boxW = Math.min(0.45, Math.max(0.28, 220 / Math.max(1, pageSizePts.w)));
              const boxH = Math.min(0.18, Math.max(0.06, (defaultFontSize * 2.4) / Math.max(1, pageSizePts.h)));
              const x = clampUnit(Math.min(pt.x, 1 - boxW));
              const y = clampUnit(Math.min(pt.y, 1 - boxH));
              const newAnn: PdfAnnotation = {
                id: createAnnotationId('txt'),
                type: 'text',
                x,
                y,
                w: boxW,
                h: boxH,
                text: 'New text',
                fontSize: defaultFontSize,
                fontFamily: 'helvetica',
                bold: false,
                italic: false,
                align: 'left',
                color: defaultColor,
              };
              onCreateAnnotation(newAnn, true);
              onToolUsedReturnToSelect();
            } else if (activeTool === 'note') {
              const noteSizeW = Math.max(0.032, 24 / Math.max(1, pageSizePts.w));
              const noteSizeH = Math.max(0.028, 24 / Math.max(1, pageSizePts.h));
              const newNote: PdfAnnotation = {
                id: createAnnotationId('note'),
                type: 'note',
                x: clampUnit(Math.min(pt.x, 1 - noteSizeW)),
                y: clampUnit(Math.min(pt.y, 1 - noteSizeH)),
                w: noteSizeW,
                h: noteSizeH,
                color: defaultColor === '#111827' ? '#f59e0b' : defaultColor,
                comment: 'Review comment',
                author: 'ImageFitHub User',
              };
              onCreateAnnotation(newNote);
              onToolUsedReturnToSelect();
            }
          }}
          className={`absolute inset-0 z-[5] ${
            activeTool === 'select' || activeTool === 'edit-text'
              ? 'touch-pan-x touch-pan-y'
              : 'touch-none'
          } ${cursorClass}`}
        >
          {/* Interactive hit targets for untouched detected PDF text blocks */}
          {canInteractWithDetectedText &&
            detectedBlocks
              .filter((b) => !editedBlockIds.has(b.id))
              .map((block) => {
                const isFocused = focusedBlockId === block.id;
                const isEditTextMode = activeTool === 'edit-text';
                return (
                  <div
                    key={block.id}
                    data-detected-text-id={block.id}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isEditTextMode) {
                        activateBlockForEditing(block, false);
                      } else {
                        onSelectAnnotation(null);
                        setFocusedBlockId(block.id);
                      }
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      activateBlockForEditing(block, false);
                    }}
                    title={
                      isEditTextMode
                        ? `Click to edit: "${block.text}"`
                        : `Double-click or tap Edit to modify: "${block.text}"`
                    }
                    style={{
                      left: `${block.x * 100}%`,
                      top: `${block.y * 100}%`,
                      width: `${block.w * 100}%`,
                      height: `${block.h * 100}%`,
                    }}
                    className={`absolute transition-colors ${
                      isEditTextMode
                        ? 'border border-dashed border-sky-500/60 bg-sky-100/15 hover:bg-sky-200/35 hover:border-sky-600 cursor-text'
                        : isFocused
                          ? 'ring-2 ring-sky-500 bg-sky-100/25 z-20 cursor-text'
                          : 'hover:ring-1 hover:ring-sky-400/70 hover:bg-sky-100/15 cursor-text'
                    }`}
                  >
                    {isFocused && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        className="absolute -top-9 left-0 flex items-center gap-1 bg-zinc-900 text-white rounded-lg shadow-lg px-1.5 py-1 z-30"
                      >
                        <button
                          type="button"
                          onClick={() => activateBlockForEditing(block, false)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded bg-brand hover:bg-brand-dark text-white whitespace-nowrap"
                        >
                          <Pencil className="size-3" /> Edit Text
                        </button>
                        <button
                          type="button"
                          onClick={() => activateBlockForEditing(block, true)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded bg-zinc-800 hover:bg-red-600 text-white whitespace-nowrap"
                          title="Delete existing PDF text"
                        >
                          <Trash2 className="size-3" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

          {/* Live box drag creation preview */}
          {interaction?.mode === 'create-box' && (
            <div
              className="pointer-events-none absolute border border-dashed border-brand"
              style={{
                left: `${Math.min(interaction.startX, interaction.curX) * 100}%`,
                top: `${Math.min(interaction.startY, interaction.curY) * 100}%`,
                width: `${Math.abs(interaction.curX - interaction.startX) * 100}%`,
                height: `${Math.abs(interaction.curY - interaction.startY) * 100}%`,
                backgroundColor:
                  interaction.tool === 'highlight'
                    ? `${defaultColor === '#111827' ? '#facc15' : defaultColor}55`
                    : interaction.tool === 'whiteout'
                      ? '#ffffff'
                      : 'transparent',
                borderRadius: interaction.tool === 'ellipse' ? '9999px' : '2px',
              }}
            />
          )}

          {pageState.annotations.map((ann) => {
            const isSelected = ann.id === selectedId;

            if (ann.type === 'draw') {
              if (!ann.points.length) return null;
              const xs = ann.points.map((p) => p.x);
              const ys = ann.points.map((p) => p.y);
              const minX = Math.max(0, Math.min(...xs) - 0.01);
              const minY = Math.max(0, Math.min(...ys) - 0.01);
              const maxX = Math.min(1, Math.max(...xs) + 0.01);
              const maxY = Math.min(1, Math.max(...ys) + 0.01);
              return (
                <div
                  key={ann.id}
                  onPointerDown={(e) => startMove(e, ann)}
                  className={`absolute ${
                    activeTool === 'select' ? 'cursor-move' : 'pointer-events-none'
                  } ${isSelected ? 'ring-2 ring-brand bg-brand/5' : ''}`}
                  style={{
                    left: `${minX * 100}%`,
                    top: `${minY * 100}%`,
                    width: `${Math.max(0.025, maxX - minX) * 100}%`,
                    height: `${Math.max(0.025, maxY - minY) * 100}%`,
                  }}
                />
              );
            }

            if (ann.type === 'line' || ann.type === 'arrow') {
              const minX = Math.min(ann.x1, ann.x2) - 0.015;
              const minY = Math.min(ann.y1, ann.y2) - 0.015;
              const maxX = Math.max(ann.x1, ann.x2) + 0.015;
              const maxY = Math.max(ann.y1, ann.y2) + 0.015;
              return (
                <div key={ann.id}>
                  <div
                    onPointerDown={(e) => startMove(e, ann)}
                    className={`absolute ${
                      activeTool === 'select' ? 'cursor-move' : 'pointer-events-none'
                    } ${isSelected ? 'ring-1 ring-brand/70 bg-brand/5' : ''}`}
                    style={{
                      left: `${Math.max(0, minX) * 100}%`,
                      top: `${Math.max(0, minY) * 100}%`,
                      width: `${Math.max(0.03, maxX - minX) * 100}%`,
                      height: `${Math.max(0.03, maxY - minY) * 100}%`,
                    }}
                  />
                  {isSelected && (
                    <>
                      <button
                        type="button"
                        aria-label="Move start point"
                        onPointerDown={(e) => startLineResize(e, ann, 'p1')}
                        className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-brand shadow cursor-grab z-10"
                        style={{ left: `${ann.x1 * 100}%`, top: `${ann.y1 * 100}%` }}
                      />
                      <button
                        type="button"
                        aria-label="Move end point"
                        onPointerDown={(e) => startLineResize(e, ann, 'p2')}
                        className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-brand shadow cursor-grab z-10"
                        style={{ left: `${ann.x2 * 100}%`, top: `${ann.y2 * 100}%` }}
                      />
                    </>
                  )}
                </div>
              );
            }

            if (ann.type === 'underline' || ann.type === 'strikethrough') {
              return (
                <div
                  key={ann.id}
                  onPointerDown={(e) => startMove(e, ann)}
                  className={`absolute -translate-y-1/2 ${
                    activeTool === 'select' ? 'cursor-move' : 'pointer-events-none'
                  } ${isSelected ? 'ring-2 ring-brand bg-brand/5 rounded' : ''}`}
                  style={{
                    left: `${ann.x * 100}%`,
                    top: `${ann.y * 100}%`,
                    width: `${ann.w * 100}%`,
                    height: '18px',
                  }}
                >
                  {isSelected && (
                    <>
                      <button
                        type="button"
                        aria-label="Resize left"
                        onPointerDown={(e) => startLineResize(e, ann, 'p1')}
                        className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-white border-2 border-brand shadow cursor-ew-resize"
                      />
                      <button
                        type="button"
                        aria-label="Resize right"
                        onPointerDown={(e) => startLineResize(e, ann, 'p2')}
                        className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-white border-2 border-brand shadow cursor-ew-resize"
                      />
                    </>
                  )}
                </div>
              );
            }

            // Box-based annotations: existing-text, text, highlight, rect, ellipse, whiteout, note, image, signature
            const boxStyle: React.CSSProperties = {
              left: `${ann.x * 100}%`,
              top: `${ann.y * 100}%`,
              width: `${ann.w * 100}%`,
              height: `${ann.h * 100}%`,
            };

            if (ann.type === 'highlight') {
              boxStyle.backgroundColor = ann.color;
              boxStyle.opacity = ann.opacity;
            } else if (ann.type === 'whiteout') {
              boxStyle.backgroundColor = '#ffffff';
              boxStyle.border = isSelected ? '1px solid #e5322d' : '1px dashed #d4d4d8';
            } else if (ann.type === 'rect' || ann.type === 'ellipse') {
              boxStyle.borderColor = ann.color;
              boxStyle.borderWidth = `${Math.max(1.5, ann.strokeWidth * computedScale)}px`;
              boxStyle.borderStyle = 'solid';
              if (ann.type === 'ellipse') boxStyle.borderRadius = '9999px';
            } else if (ann.type === 'note') {
              boxStyle.backgroundColor = ann.color;
              boxStyle.borderRadius = '6px';
            }

            const asset =
              ann.type === 'image' || ann.type === 'signature'
                ? assets[ann.assetId]
                : undefined;
            const isEditingThisText =
              !isMobileViewport &&
              (ann.type === 'text' || ann.type === 'existing-text') &&
              editingTextId === ann.id;
            const canMoveAnn =
              activeTool === 'select' ||
              (activeTool === 'edit-text' && ann.type === 'existing-text');

            const existingFitInfo =
              ann.type === 'existing-text' ? assessExistingTextFit(ann) : null;
            const existingSingleLine =
              ann.type === 'existing-text' &&
              !ann.userResizedBox &&
              !ann.newText.includes('\n') &&
              Math.abs(ann.rotationDeg) <= 12;

            if (ann.type === 'existing-text' && existingSingleLine && existingFitInfo) {
              const ratioW =
                existingFitInfo.measuredWidthPts /
                Math.max(8, existingFitInfo.originalWidthPts);
              const desiredW = Math.min(
                ann.origAvailableMaxW || ann.w,
                Math.max(ann.w, ann.origW * Math.max(1, ratioW) + 0.008)
              );
              boxStyle.width = `${desiredW * 100}%`;
            }

            const existingPreviewFontPts =
              ann.type === 'existing-text' &&
              ann.fitMode === 'fit-box' &&
              existingFitInfo
                ? existingFitInfo.recommendedFitFontSize
                : ann.type === 'existing-text'
                  ? ann.fontSize
                  : 12;

            return (
              <div
                key={ann.id}
                onPointerDown={(e) => startMove(e, ann)}
                onDoubleClick={(e) => {
                  if (ann.type === 'text' || ann.type === 'existing-text') {
                    e.stopPropagation();
                    onSelectAnnotation(ann.id);
                    if (ann.type === 'existing-text' && ann.deleted) {
                      onUpdateAnnotationLive({ ...ann, deleted: false }, true);
                    }
                    onStartEditText(ann.id);
                  }
                }}
                style={boxStyle}
                className={`absolute ${
                  canMoveAnn ? 'cursor-move touch-none' : 'pointer-events-none'
                } ${
                  ann.type === 'existing-text' &&
                  existingFitInfo?.overflowsAvailableLine &&
                  ann.fitMode !== 'fit-box'
                    ? 'ring-2 ring-amber-500 ring-offset-1 z-20'
                    : isSelected
                      ? 'ring-2 ring-brand ring-offset-1 z-20'
                      : ann.type === 'text' || ann.type === 'existing-text'
                        ? 'hover:ring-1 hover:ring-sky-500/70 z-10'
                        : 'z-10'
                }`}
              >
                {ann.type === 'existing-text' &&
                  (ann.deleted ? (
                    <div className="w-full h-full flex items-center justify-center">
                      {isSelected && (
                        <span className="text-[10px] font-semibold bg-red-600 text-white px-1.5 py-0.5 rounded whitespace-nowrap">
                          Text Deleted
                        </span>
                      )}
                    </div>
                  ) : isEditingThisText ? (
                    <textarea
                      autoFocus
                      aria-label="Edit existing PDF text"
                      value={ann.newText}
                      onChange={(e) =>
                        onUpdateAnnotationLive(
                          { ...ann, newText: e.target.value },
                          false
                        )
                      }
                      onBlur={() => {
                        onUpdateAnnotationLive(ann, true);
                        onStartEditText(null);
                      }}
                      onPointerDown={(e) => e.stopPropagation()}
                      style={{
                        fontFamily: fontCssFamily(ann.fontFamily),
                        fontSize: `${Math.max(7.5, existingPreviewFontPts * computedScale)}px`,
                        fontWeight: ann.fontWeight || (ann.bold ? 700 : 400),
                        fontStyle: ann.italic ? 'italic' : 'normal',
                        textAlign: ann.align,
                        color: ann.color,
                        backgroundColor: ann.bgColor || '#ffffff',
                        lineHeight: ann.lineHeightRatio || 1.2,
                        letterSpacing: ann.charSpacing
                          ? `${ann.charSpacing * computedScale}px`
                          : undefined,
                      }}
                      className="w-full h-full min-w-[110px] min-h-[28px] resize-none outline-none p-0.5 border border-sky-600 rounded shadow-sm"
                    />
                  ) : (
                    <div
                      style={{
                        fontFamily: fontCssFamily(ann.fontFamily),
                        fontSize: `${Math.max(7.5, existingPreviewFontPts * computedScale)}px`,
                        fontWeight: ann.fontWeight || (ann.bold ? 700 : 400),
                        fontStyle: ann.italic ? 'italic' : 'normal',
                        textAlign: ann.align,
                        color: ann.color,
                        lineHeight: ann.lineHeightRatio || 1.2,
                        letterSpacing: ann.charSpacing
                          ? `${ann.charSpacing * computedScale}px`
                          : undefined,
                        wordBreak: existingSingleLine ? 'normal' : 'break-word',
                        whiteSpace: existingSingleLine ? 'nowrap' : 'pre-wrap',
                        transform:
                          Math.abs(ann.rotationDeg) > 12
                            ? `rotate(${ann.rotationDeg}deg)`
                            : undefined,
                      }}
                      className={`w-full h-full ${
                        existingSingleLine ? 'overflow-visible' : 'overflow-hidden'
                      }`}
                    >
                      {ann.newText || ' '}
                    </div>
                  ))}

                {ann.type === 'text' &&
                  (isEditingThisText ? (
                    <textarea
                      autoFocus
                      aria-label="Edit added text box"
                      value={ann.text}
                      onChange={(e) =>
                        onUpdateAnnotationLive(
                          { ...ann, text: e.target.value },
                          false
                        )
                      }
                      onBlur={() => {
                        onUpdateAnnotationLive(ann, true);
                        onStartEditText(null);
                      }}
                      onPointerDown={(e) => e.stopPropagation()}
                      style={{
                        fontFamily: fontCssFamily(ann.fontFamily),
                        fontSize: `${Math.max(8, ann.fontSize * computedScale)}px`,
                        fontWeight: ann.bold ? 700 : 400,
                        fontStyle: ann.italic ? 'italic' : 'normal',
                        textAlign: ann.align,
                        color: ann.color,
                        lineHeight: 1.25,
                      }}
                      className="w-full h-full bg-white/90 resize-none outline-none p-0.5 border border-brand rounded"
                    />
                  ) : (
                    <div
                      style={{
                        fontFamily: fontCssFamily(ann.fontFamily),
                        fontSize: `${Math.max(8, ann.fontSize * computedScale)}px`,
                        fontWeight: ann.bold ? 700 : 400,
                        fontStyle: ann.italic ? 'italic' : 'normal',
                        textAlign: ann.align,
                        color: ann.color,
                        lineHeight: 1.25,
                        wordBreak: 'break-word',
                        whiteSpace: 'pre-wrap',
                      }}
                      className="w-full h-full overflow-hidden p-0.5"
                    >
                      {ann.text || ' '}
                    </div>
                  ))}

                {ann.type === 'note' && (
                  <div
                    className="w-full h-full grid place-items-center text-zinc-900 shadow-sm border border-amber-700/40 rounded-[6px] relative"
                    title={ann.comment || 'Sticky note'}
                  >
                    <MessageSquareText className="size-4" />
                    {isSelected && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        className="absolute left-full top-0 ml-2 w-48 rounded-xl bg-amber-50 border border-amber-300 shadow-lg p-2 text-[11px] text-amber-950 z-30"
                      >
                        <p className="font-semibold mb-1">Sticky Note</p>
                        <p className="whitespace-pre-wrap break-words">
                          {ann.comment || 'Empty note'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {(ann.type === 'image' || ann.type === 'signature') && asset && (
                  <img
                    src={asset.dataUrl}
                    alt={asset.name}
                    draggable={false}
                    className="w-full h-full object-fill pointer-events-none"
                  />
                )}

                {/* Quick context actions on selected existing-text for effortless touch/mouse UX */}
                {isSelected && !isEditingThisText && ann.type === 'existing-text' && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="absolute -top-9 left-0 flex items-center gap-1 bg-zinc-900 text-white rounded-lg shadow-lg px-1.5 py-1 z-30"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (ann.deleted) {
                          onUpdateAnnotationLive({ ...ann, deleted: false }, true);
                        }
                        onStartEditText(ann.id);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded bg-brand hover:bg-brand-dark text-white whitespace-nowrap"
                    >
                      <Pencil className="size-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAnnotation(ann.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded bg-zinc-800 hover:bg-zinc-700 text-white whitespace-nowrap"
                      title="Revert to original PDF text"
                    >
                      Revert
                    </button>
                  </div>
                )}

                {isSelected && !isEditingThisText && ann.type !== 'note' && (
                  <>
                    {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                      <button
                        key={corner}
                        type="button"
                        aria-label={`Resize ${corner}`}
                        onPointerDown={(e) => startBoxResize(e, ann, corner)}
                        className={`touch-none absolute size-6 lg:size-3.5 bg-white border-2 border-brand rounded-md lg:rounded-sm shadow z-20 ${
                          corner === 'nw'
                            ? '-top-3 -left-3 lg:-top-1.5 lg:-left-1.5 cursor-nwse-resize'
                            : corner === 'ne'
                              ? '-top-3 -right-3 lg:-top-1.5 lg:-right-1.5 cursor-nesw-resize'
                              : corner === 'sw'
                                ? '-bottom-3 -left-3 lg:-bottom-1.5 lg:-left-1.5 cursor-nesw-resize'
                                : '-bottom-3 -right-3 lg:-bottom-1.5 lg:-right-1.5 cursor-nwse-resize'
                        }`}
                      />
                    ))}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
