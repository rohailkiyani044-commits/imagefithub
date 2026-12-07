import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Eraser,
  FileText,
  FileUp,
  Highlighter,
  ImagePlus,
  Info,
  LoaderCircle,
  Lock,
  Maximize2,
  Minus,
  MousePointer2,
  MoveUpRight,
  Paintbrush,
  Pencil,
  PenTool,
  Redo2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Square,
  StickyNote,
  Strikethrough,
  Type,
  Underline,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
} from 'pdfjs-dist';
import { exportEditedPdf } from '../utils/pdfEditorExport';
import type {
  EditorAsset,
  EditorDocumentSnapshot,
  EditorPageState,
  EditorToolMode,
  ExistingTextEditAnnotation,
  PageNumbersConfig,
  PdfAnnotation,
  TextAnnotation,
} from '../utils/pdfEditorTypes';
import {
  createAnnotationId,
  normalizeRotation,
  rotateAnnotationNormalized,
} from '../utils/pdfEditorTypes';
import { MobileBottomControls } from './pdf-editor/MobileBottomControls';
import { MobileTextEditorSheet } from './pdf-editor/MobileTextEditorSheet';
import {
  PageCanvasStage,
  type PageAnalysisInfo,
} from './pdf-editor/PageCanvasStage';
import { PageThumbnailsSidebar } from './pdf-editor/PageThumbnailsSidebar';
import { PropertiesPanel } from './pdf-editor/PropertiesPanel';
import { SignatureModal } from './pdf-editor/SignatureModal';

const MAX_HISTORY = 50;
const ONBOARDING_STORAGE_KEY = 'ifh_edit_pdf_guide_dismissed';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

async function getPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
  return pdfjs;
}

function cloneSnapshot(snap: EditorDocumentSnapshot): EditorDocumentSnapshot {
  return {
    pageNumbers: { ...snap.pageNumbers },
    pages: snap.pages.map((p) => ({
      ...p,
      annotations: p.annotations.map((a) =>
        a.type === 'draw' ? { ...a, points: a.points.map((pt) => ({ ...pt })) } : { ...a }
      ),
    })),
  };
}

interface LoadedDocInfo {
  name: string;
  size: number;
  bytes: Uint8Array;
  proxy: PDFDocumentProxy;
  loadingTask: PDFDocumentLoadingTask;
}

export function EditPdfWorkspace() {
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const exportUrlRef = useRef<string | null>(null);
  const newlyCreatedTextIdRef = useRef<string | null>(null);
  const savedScrollYRef = useRef<number | null>(null);

  const [docInfo, setDocInfo] = useState<LoadedDocInfo | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState<'pages' | 'options' | null>(null);

  // Document editing state + Undo / Redo stacks
  const [snapshot, setSnapshot] = useState<EditorDocumentSnapshot>({
    pages: [],
    pageNumbers: { enabled: false, startNumber: 1, position: 'bottom-center' },
  });
  const [past, setPast] = useState<EditorDocumentSnapshot[]>([]);
  const [future, setFuture] = useState<EditorDocumentSnapshot[]>([]);
  const [assets, setAssets] = useState<Record<string, EditorAsset>>({});
  const [isDirty, setIsDirty] = useState(false);

  // Active page text analysis cache (per sourcePageIndex:rotationDelta)
  const [pageAnalysisMap, setPageAnalysisMap] = useState<
    Record<string, PageAnalysisInfo>
  >({});

  // UI & active tool state
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [activeTool, setActiveTool] = useState<EditorToolMode>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [zoomMode, setZoomMode] = useState<number | 'fit-width' | 'fit-page'>('fit-width');
  const [effectiveZoom, setEffectiveZoom] = useState(100);
  const [guideDismissed, setGuideDismissed] = useState(false);

  // Tool defaults
  const [defaultColor, setDefaultColor] = useState('#111827');
  const [defaultStrokeWidth, setDefaultStrokeWidth] = useState(2.5);
  const [defaultFontSize, setDefaultFontSize] = useState(16);
  const [defaultHighlightOpacity, setDefaultHighlightOpacity] = useState(0.35);

  // Modals / dialogs
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [replacingAnnotationId, setReplacingAnnotationId] = useState<string | null>(null);
  const [pendingDeletePageIdx, setPendingDeletePageIdx] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<'change-pdf' | 'reset-edits' | null>(null);

  // Export state
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState('');
  const [exportedResult, setExportedResult] = useState<{
    name: string;
    url: string;
    size: number;
  } | null>(null);

  const savedSignatures = useMemo(
    () => Object.values(assets).filter((a) => a.kind === 'signature'),
    [assets]
  );

  const activePage = snapshot.pages[activePageIndex] ?? null;
  const activePageKey = activePage
    ? `${activePage.sourcePageIndex}:${activePage.rotationDelta}`
    : '';
  const activeAnalysis = activePageKey ? pageAnalysisMap[activePageKey] : undefined;

  const selectedAnnotation = useMemo(() => {
    if (!activePage || !selectedId) return null;
    return activePage.annotations.find((a) => a.id === selectedId) ?? null;
  }, [activePage, selectedId]);

  const activeMobileEditingAnnotation = useMemo(() => {
    if (!isMobileViewport || !activePage || !editingTextId) return null;
    const found = activePage.annotations.find((a) => a.id === editingTextId);
    if (!found || (found.type !== 'existing-text' && found.type !== 'text')) {
      return null;
    }
    return found as ExistingTextEditAnnotation | TextAnnotation;
  }, [isMobileViewport, activePage, editingTextId]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(ONBOARDING_STORAGE_KEY) === '1') {
        setGuideDismissed(true);
      }
    } catch {
      // Ignore storage access errors safely
    }
    const mq = window.matchMedia('(max-width: 1023px)');
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  useEffect(() => {
    return () => {
      if (exportUrlRef.current) {
        URL.revokeObjectURL(exportUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const task = docInfo?.loadingTask;
    return () => {
      if (task) {
        void task.destroy();
      }
    };
  }, [docInfo]);

  const commitSnapshot = useCallback(
    (next: EditorDocumentSnapshot) => {
      setPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), cloneSnapshot(snapshot)]);
      setFuture([]);
      setSnapshot(next);
      setIsDirty(true);
    },
    [snapshot]
  );

  const handleUndo = useCallback(() => {
    if (!past.length) return;
    const previous = past[past.length - 1];
    setFuture((f) => [cloneSnapshot(snapshot), ...f.slice(0, MAX_HISTORY - 1)]);
    setPast((p) => p.slice(0, -1));
    setSnapshot(previous);
    setSelectedId(null);
    setEditingTextId(null);
    setActivePageIndex((idx) =>
      Math.max(0, Math.min(idx, Math.max(0, previous.pages.length - 1)))
    );
  }, [past, snapshot]);

  const handleRedo = useCallback(() => {
    if (!future.length) return;
    const next = future[0];
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), cloneSnapshot(snapshot)]);
    setFuture((f) => f.slice(1));
    setSnapshot(next);
    setSelectedId(null);
    setEditingTextId(null);
    setActivePageIndex((idx) =>
      Math.max(0, Math.min(idx, Math.max(0, next.pages.length - 1)))
    );
  }, [future, snapshot]);

  const deleteAnnotationById = useCallback(
    (targetId: string) => {
      if (!activePage) return;
      const nextPages = snapshot.pages.map((p, idx) =>
        idx === activePageIndex
          ? { ...p, annotations: p.annotations.filter((a) => a.id !== targetId) }
          : p
      );
      commitSnapshot({ ...snapshot, pages: nextPages });
      if (selectedId === targetId) setSelectedId(null);
      if (editingTextId === targetId) setEditingTextId(null);
    },
    [selectedId, editingTextId, activePage, activePageIndex, snapshot, commitSnapshot]
  );

  const deleteSelectedAnnotation = useCallback(() => {
    if (!selectedId) return;
    deleteAnnotationById(selectedId);
  }, [selectedId, deleteAnnotationById]);

  useEffect(() => {
    if (!docInfo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (isTyping && editingTextId) return;
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        if (isTyping && editingTextId) return;
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'Escape') {
        setEditingTextId(null);
        setSelectedId(null);
        setActiveTool('select');
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && !isTyping && selectedId) {
        e.preventDefault();
        deleteSelectedAnnotation();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docInfo, editingTextId, selectedId, handleUndo, handleRedo, deleteSelectedAnnotation]);

  function clearExportResult() {
    if (exportUrlRef.current) {
      URL.revokeObjectURL(exportUrlRef.current);
      exportUrlRef.current = null;
    }
    setExportedResult(null);
  }

  function dismissGuide() {
    setGuideDismissed(true);
    try {
      window.sessionStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures safely
    }
  }

  async function loadPdfFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    clearExportResult();

    const isPdfMimeOrExt =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdfMimeOrExt) {
      setError('Please select a valid PDF file (.pdf). Other file formats are not supported.');
      return;
    }
    if (file.size === 0) {
      setError('The selected PDF file is empty (0 bytes).');
      return;
    }

    setLoadingPdf(true);
    try {
      const arrayBuf = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuf);
      const pdfjs = await getPdfJs();
      const loadingTask = pdfjs.getDocument({ data: bytes.slice() });
      const proxy = await loadingTask.promise;

      if (proxy.numPages < 1) {
        await loadingTask.destroy();
        throw new Error('This PDF contains zero pages.');
      }

      const initialPages: EditorPageState[] = Array.from(
        { length: proxy.numPages },
        (_, idx) => ({
          id: `pg-${idx}-${Date.now().toString(36)}`,
          sourcePageIndex: idx,
          rotationDelta: 0,
          annotations: [],
        })
      );

      setDocInfo({
        name: file.name,
        size: file.size,
        bytes,
        proxy,
        loadingTask,
      });
      setPageAnalysisMap({});
      setSnapshot({
        pages: initialPages,
        pageNumbers: { enabled: false, startNumber: 1, position: 'bottom-center' },
      });
      setPast([]);
      setFuture([]);
      setAssets({});
      setIsDirty(false);
      setActivePageIndex(0);
      setActiveTool('select');
      setSelectedId(null);
      setEditingTextId(null);
      setZoomMode('fit-width');
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      const msg = err instanceof Error ? err.message : '';
      if (name === 'PasswordException' || /password|encrypt/i.test(msg)) {
        setError(
          'This PDF is password-protected or encrypted. Unlock the PDF first before editing it locally.'
        );
      } else if (/invalid pdf|corrupt|header/i.test(msg) || name === 'InvalidPDFException') {
        setError(
          'This file does not appear to be a valid or readable PDF document (it may be corrupted).'
        );
      } else {
        setError(msg || 'Unable to open this PDF file.');
      }
    } finally {
      setLoadingPdf(false);
    }
  }

  function closeDocumentWorkspace() {
    clearExportResult();
    setDocInfo(null);
    setPageAnalysisMap({});
    setSnapshot({
      pages: [],
      pageNumbers: { enabled: false, startNumber: 1, position: 'bottom-center' },
    });
    setPast([]);
    setFuture([]);
    setAssets({});
    setIsDirty(false);
    setSelectedId(null);
    setEditingTextId(null);
    setError(null);
    setConfirmAction(null);
  }

  function resetCurrentDocumentEdits() {
    if (!docInfo) return;
    clearExportResult();
    const initialPages: EditorPageState[] = Array.from(
      { length: docInfo.proxy.numPages },
      (_, idx) => ({
        id: `pg-${idx}-${Date.now().toString(36)}`,
        sourcePageIndex: idx,
        rotationDelta: 0,
        annotations: [],
      })
    );
    commitSnapshot({
      pages: initialPages,
      pageNumbers: { enabled: false, startNumber: 1, position: 'bottom-center' },
    });
    setIsDirty(false);
    setActivePageIndex(0);
    setSelectedId(null);
    setEditingTextId(null);
    setConfirmAction(null);
  }

  const handlePageAnalyzed = useCallback((pageKey: string, info: PageAnalysisInfo) => {
    setPageAnalysisMap((prev) => {
      if (prev[pageKey] && prev[pageKey].blocks.length === info.blocks.length) {
        return prev;
      }
      return { ...prev, [pageKey]: info };
    });
  }, []);

  function handleCreateAnnotation(ann: PdfAnnotation, openTextEditor = false) {
    if (!activePage) return;
    if (openTextEditor && isMobileViewport) {
      savedScrollYRef.current = window.scrollY;
      newlyCreatedTextIdRef.current = ann.id;
    } else {
      newlyCreatedTextIdRef.current = null;
    }
    const nextPages = snapshot.pages.map((p, idx) =>
      idx === activePageIndex
        ? { ...p, annotations: [...p.annotations, ann] }
        : p
    );
    commitSnapshot({ ...snapshot, pages: nextPages });
    setSelectedId(ann.id);
    if (openTextEditor) {
      setEditingTextId(ann.id);
    }
  }

  function handleUpdateAnnotation(updated: PdfAnnotation, commitHistory = true) {
    if (!activePage) return;
    const nextPages = snapshot.pages.map((p, idx) =>
      idx === activePageIndex
        ? {
            ...p,
            annotations: p.annotations.map((a) => (a.id === updated.id ? updated : a)),
          }
        : p
    );
    const nextSnap = { ...snapshot, pages: nextPages };
    if (commitHistory) {
      commitSnapshot(nextSnap);
    } else {
      setSnapshot(nextSnap);
      setIsDirty(true);
    }
  }

  function handleDuplicateSelected() {
    if (!selectedAnnotation || !activePage || selectedAnnotation.type === 'existing-text') {
      return;
    }
    const dup: PdfAnnotation = (() => {
      const id = createAnnotationId(selectedAnnotation.type);
      if (selectedAnnotation.type === 'line' || selectedAnnotation.type === 'arrow') {
        return {
          ...selectedAnnotation,
          id,
          x1: Math.min(0.95, selectedAnnotation.x1 + 0.03),
          y1: Math.min(0.95, selectedAnnotation.y1 + 0.03),
          x2: Math.min(0.95, selectedAnnotation.x2 + 0.03),
          y2: Math.min(0.95, selectedAnnotation.y2 + 0.03),
        };
      }
      if (selectedAnnotation.type === 'draw') {
        return {
          ...selectedAnnotation,
          id,
          points: selectedAnnotation.points.map((pt) => ({
            x: Math.min(0.98, pt.x + 0.03),
            y: Math.min(0.98, pt.y + 0.03),
          })),
        };
      }
      if (
        selectedAnnotation.type === 'underline' ||
        selectedAnnotation.type === 'strikethrough'
      ) {
        return {
          ...selectedAnnotation,
          id,
          x: Math.min(1 - selectedAnnotation.w, selectedAnnotation.x + 0.03),
          y: Math.min(0.96, selectedAnnotation.y + 0.03),
        };
      }
      return {
        ...selectedAnnotation,
        id,
        x: Math.min(1 - selectedAnnotation.w, selectedAnnotation.x + 0.03),
        y: Math.min(1 - selectedAnnotation.h, selectedAnnotation.y + 0.03),
      };
    })();

    const nextPages = snapshot.pages.map((p, idx) =>
      idx === activePageIndex ? { ...p, annotations: [...p.annotations, dup] } : p
    );
    commitSnapshot({ ...snapshot, pages: nextPages });
    setSelectedId(dup.id);
  }

  function placeAssetOnActivePage(asset: EditorAsset) {
    if (!activePage) return;
    setAssets((prev) => ({ ...prev, [asset.id]: asset }));

    if (replacingAnnotationId) {
      const existing = activePage.annotations.find(
        (a) => a.id === replacingAnnotationId
      );
      if (existing && (existing.type === 'image' || existing.type === 'signature')) {
        const aspect = asset.naturalWidth / Math.max(1, asset.naturalHeight);
        const newH = Math.min(0.6, Math.max(0.05, existing.w / Math.max(0.2, aspect)));
        handleUpdateAnnotation(
          { ...existing, assetId: asset.id, h: newH, label: asset.name },
          true
        );
        setReplacingAnnotationId(null);
        setSignatureModalOpen(false);
        return;
      }
      setReplacingAnnotationId(null);
    }

    const aspect = asset.naturalWidth / Math.max(1, asset.naturalHeight);
    const w = asset.kind === 'signature' ? 0.28 : 0.34;
    const h = Math.max(0.05, Math.min(0.45, w / Math.max(0.25, aspect)));
    const newAnn: PdfAnnotation = {
      id: createAnnotationId(asset.kind === 'signature' ? 'sig' : 'img'),
      type: asset.kind === 'signature' ? 'signature' : 'image',
      assetId: asset.id,
      x: 0.35,
      y: 0.4,
      w,
      h,
      label: asset.name,
    };
    handleCreateAnnotation(newAnn);
    setActiveTool('select');
    setSignatureModalOpen(false);
  }

  async function handleImageFileSelected(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid PNG, JPG, or WEBP image file.');
      return;
    }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read the selected image.'));
        reader.readAsDataURL(file);
      });
      const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth || 300, h: img.naturalHeight || 200 });
        img.onerror = () => reject(new Error('The selected image could not be decoded.'));
        img.src = dataUrl;
      });
      const asset: EditorAsset = {
        id: `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'image',
        name: file.name || 'Inserted Image',
        dataUrl,
        mimeType: file.type,
        naturalWidth: dims.w,
        naturalHeight: dims.h,
      };
      placeAssetOnActivePage(asset);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to insert image.');
    }
  }

  function handleRotatePage(pageIdx: number, direction: 'cw' | 'ccw') {
    const delta = direction === 'cw' ? 90 : 270;
    const nextPages = snapshot.pages.map((p, idx) =>
      idx === pageIdx
        ? {
            ...p,
            rotationDelta: normalizeRotation(p.rotationDelta + delta),
            annotations: p.annotations.map((ann) =>
              rotateAnnotationNormalized(ann, direction)
            ),
          }
        : p
    );
    commitSnapshot({ ...snapshot, pages: nextPages });
  }

  function handleDuplicatePage(pageIdx: number) {
    const target = snapshot.pages[pageIdx];
    if (!target) return;
    const clonedPage: EditorPageState = {
      id: `pg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      sourcePageIndex: target.sourcePageIndex,
      rotationDelta: target.rotationDelta,
      blankWidthPts: target.blankWidthPts,
      blankHeightPts: target.blankHeightPts,
      annotations: target.annotations.map((ann) => ({
        ...ann,
        id: createAnnotationId(ann.type),
        ...(ann.type === 'draw' ? { points: ann.points.map((pt) => ({ ...pt })) } : {}),
      })),
    };
    const nextPages = [
      ...snapshot.pages.slice(0, pageIdx + 1),
      clonedPage,
      ...snapshot.pages.slice(pageIdx + 1),
    ];
    commitSnapshot({ ...snapshot, pages: nextPages });
    setActivePageIndex(pageIdx + 1);
    setSelectedId(null);
  }

  function handleInsertBlankPage(afterIndex: number) {
    const bw = activeAnalysis?.pageWidthPts || 612;
    const bh = activeAnalysis?.pageHeightPts || 792;
    const blankPage: EditorPageState = {
      id: `pg-blank-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      sourcePageIndex: -1,
      rotationDelta: 0,
      blankWidthPts: bw,
      blankHeightPts: bh,
      annotations: [],
    };
    const nextPages = [
      ...snapshot.pages.slice(0, afterIndex + 1),
      blankPage,
      ...snapshot.pages.slice(afterIndex + 1),
    ];
    commitSnapshot({ ...snapshot, pages: nextPages });
    setActivePageIndex(afterIndex + 1);
    setSelectedId(null);
    setEditingTextId(null);
  }

  function handleMovePage(fromIdx: number, toIdx: number) {
    if (
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= snapshot.pages.length ||
      toIdx >= snapshot.pages.length
    ) {
      return;
    }
    const nextPages = [...snapshot.pages];
    const [moved] = nextPages.splice(fromIdx, 1);
    nextPages.splice(toIdx, 0, moved);
    commitSnapshot({ ...snapshot, pages: nextPages });

    if (activePageIndex === fromIdx) {
      setActivePageIndex(toIdx);
    } else if (activePageIndex > fromIdx && activePageIndex <= toIdx) {
      setActivePageIndex(activePageIndex - 1);
    } else if (activePageIndex < fromIdx && activePageIndex >= toIdx) {
      setActivePageIndex(activePageIndex + 1);
    }
  }

  function confirmDeletePage() {
    if (pendingDeletePageIdx === null || snapshot.pages.length <= 1) {
      setPendingDeletePageIdx(null);
      return;
    }
    const nextPages = snapshot.pages.filter((_, idx) => idx !== pendingDeletePageIdx);
    commitSnapshot({ ...snapshot, pages: nextPages });
    setActivePageIndex((cur) => {
      if (cur > pendingDeletePageIdx) return cur - 1;
      return Math.min(cur, nextPages.length - 1);
    });
    setSelectedId(null);
    setEditingTextId(null);
    setPendingDeletePageIdx(null);
  }

  function handleChangePageNumbers(cfg: PageNumbersConfig) {
    commitSnapshot({ ...snapshot, pageNumbers: cfg });
  }

  async function handleExportPdf() {
    if (!docInfo || !snapshot.pages.length || exporting) return;
    setError(null);
    setExporting(true);
    setExportProgress('Preparing PDF export…');
    clearExportResult();

    try {
      const pdfBytes = await exportEditedPdf({
        sourceBytes: docInfo.bytes,
        pages: snapshot.pages,
        assets,
        pageNumbers: snapshot.pageNumbers,
        onProgress: setExportProgress,
      });

      const blob = new Blob([new Uint8Array(pdfBytes)], {
        type: 'application/pdf',
      });
      const url = URL.createObjectURL(blob);
      exportUrlRef.current = url;

      const baseName = docInfo.name.replace(/\.pdf$/i, '') || 'document';
      const outName = `${baseName}-edited.pdf`;

      setExportedResult({
        name: outName,
        url,
        size: blob.size,
      });

      const a = document.createElement('a');
      a.href = url;
      a.download = outName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to export the edited PDF. Please try again.'
      );
    } finally {
      setExporting(false);
      setExportProgress('');
    }
  }

  const toolsList: Array<{
    id: EditorToolMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tooltip: string;
  }> = [
    { id: 'select', label: 'Select', icon: MousePointer2, tooltip: 'Select, move & resize objects' },
    { id: 'edit-text', label: 'Edit Text', icon: FileText, tooltip: 'Click existing PDF text to edit or delete' },
    { id: 'text', label: 'Add Text', icon: Type, tooltip: 'Insert new customizable text box' },
    { id: 'highlight', label: 'Highlight', icon: Highlighter, tooltip: 'Highlight region' },
    { id: 'underline', label: 'Underline', icon: Underline, tooltip: 'Underline text' },
    { id: 'strikethrough', label: 'Strike', icon: Strikethrough, tooltip: 'Strikethrough text' },
    { id: 'draw', label: 'Draw', icon: Pencil, tooltip: 'Freehand pen drawing' },
    { id: 'marker', label: 'Marker', icon: Paintbrush, tooltip: 'Semi-transparent marker stroke' },
    { id: 'rect', label: 'Rectangle', icon: Square, tooltip: 'Draw rectangle outline' },
    { id: 'ellipse', label: 'Circle', icon: Circle, tooltip: 'Draw circle or oval' },
    { id: 'line', label: 'Line', icon: Minus, tooltip: 'Draw straight line' },
    { id: 'arrow', label: 'Arrow', icon: MoveUpRight, tooltip: 'Draw arrow pointer' },
    { id: 'note', label: 'Note', icon: StickyNote, tooltip: 'Add sticky note comment' },
    { id: 'whiteout', label: 'Whiteout', icon: Eraser, tooltip: 'Visual white cover box' },
  ];

  if (!docInfo) {
    return (
      <div className="panel-3d bg-white border border-zinc-200 rounded-3xl p-4 sm:p-8 max-w-4xl mx-auto space-y-6">
        <input
          ref={pdfInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            void loadPdfFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void loadPdfFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => pdfInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pdfInputRef.current?.click();
            }
          }}
          className={`w-full border-2 border-dashed rounded-2xl py-12 sm:py-16 px-6 flex flex-col items-center text-center gap-3 transition-colors cursor-pointer ${
            dragOver
              ? 'border-brand bg-rose-50/40'
              : 'border-zinc-300 hover:border-brand bg-white'
          }`}
        >
          <span className="icon-3d size-16 rounded-2xl bg-brand/10 text-brand grid place-items-center">
            {loadingPdf ? (
              <LoaderCircle className="size-8 animate-spin" />
            ) : (
              <Upload className="size-8" />
            )}
          </span>
          <span className="text-lg font-bold text-zinc-900">
            {loadingPdf ? 'Loading PDF in browser…' : 'Drop PDF here or browse file'}
          </span>
          <span className="text-sm text-zinc-500 max-w-lg">
            Edit existing PDF text, add new text boxes, sign, highlight, strike through,
            leave sticky comments, insert images, and organize pages directly in your browser.
          </span>
          <span className="btn-3d mt-2 inline-flex items-center gap-2 bg-brand text-white text-sm font-semibold rounded-full px-7 py-3 min-h-[44px]">
            Select PDF File
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Clear Capabilities, Privacy & Limitations Overview */}
        <div className="grid sm:grid-cols-3 gap-3 text-left">
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4">
            <p className="text-xs font-bold text-zinc-900 mb-1">
              Edit Text &amp; Add Text
            </p>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Modify or delete existing selectable PDF text lines, change size or color, or add new text boxes anywhere.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4">
            <p className="text-xs font-bold text-zinc-900 mb-1">
              Sign, Annotate &amp; Images
            </p>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Draw, type, or upload signatures; add highlights, underlines, strikethroughs, shapes, sticky notes, and PNG/JPG/WEBP images.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4">
            <p className="text-xs font-bold text-zinc-900 mb-1">
              Organize &amp; Export
            </p>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Rotate, reorder, duplicate, delete, insert blank pages, add footer page numbers, and export cleanly.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-600 bg-zinc-50 border border-zinc-200/80 rounded-xl px-4 py-3">
          <span className="inline-flex items-center gap-2 font-medium text-zinc-800">
            <Lock className="size-3.5 text-emerald-600 shrink-0" />
            Your PDF is processed locally in your browser. The document is not uploaded to our editing server.
          </span>
          <span className="text-zinc-500">
            Note: Scanned image-only PDFs have no selectable text layer; Whiteout is visual cover only.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-3 sm:p-4 space-y-3 overflow-x-clip">
      <input
        ref={pdfInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          void loadPdfFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        className="hidden"
        onChange={(e) => {
          void handleImageFileSelected(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Mobile Compact Header (< lg) — designed cleanly for 320px–430px viewports */}
      <div className="lg:hidden space-y-2 border-b border-zinc-200 pb-2.5">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-zinc-900 truncate">{docInfo.name}</p>
            <p className="text-[11px] text-zinc-500 tabular-nums">
              {formatBytes(docInfo.size)} · {snapshot.pages.length} page
              {snapshot.pages.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isDirty) setConfirmAction('reset-edits');
              }}
              disabled={!isDirty}
              aria-label="Reset edits"
              title="Reset edits"
              className="size-11 rounded-lg border border-zinc-200 text-zinc-700 grid place-items-center disabled:opacity-35"
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (isDirty) {
                  setConfirmAction('change-pdf');
                } else {
                  closeDocumentWorkspace();
                }
              }}
              aria-label="Change PDF"
              title="Change PDF"
              className="size-11 rounded-lg border border-zinc-200 text-zinc-700 grid place-items-center"
            >
              <FileUp className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => void handleExportPdf()}
              disabled={exporting}
              className="btn-3d min-h-[44px] px-3 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {exporting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}
              <span>{exporting ? 'Saving…' : 'Export'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
              disabled={activePageIndex === 0}
              aria-label="Previous page"
              className="size-11 grid place-items-center text-zinc-700 disabled:opacity-35"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="px-1.5 text-[11px] font-semibold text-zinc-800 tabular-nums whitespace-nowrap">
              {activePageIndex + 1}/{snapshot.pages.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setActivePageIndex((i) =>
                  Math.min(snapshot.pages.length - 1, i + 1)
                )
              }
              disabled={activePageIndex >= snapshot.pages.length - 1}
              aria-label="Next page"
              className="size-11 grid place-items-center text-zinc-700 disabled:opacity-35"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              aria-label="Undo"
              className="size-11 grid place-items-center text-zinc-700 disabled:opacity-35"
            >
              <Undo2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              aria-label="Redo"
              className="size-11 grid place-items-center text-zinc-700 border-l border-zinc-200 disabled:opacity-35"
            >
              <Redo2 className="size-4" />
            </button>
          </div>

          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => setZoomMode(Math.max(50, effectiveZoom - 25))}
              aria-label="Zoom out"
              className="size-11 grid place-items-center text-zinc-700"
            >
              <ZoomOut className="size-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomMode((prev) =>
                  prev === 'fit-width'
                    ? 'fit-page'
                    : prev === 'fit-page'
                      ? 100
                      : 'fit-width'
                )
              }
              aria-label="Cycle zoom mode"
              className="min-h-[44px] px-1.5 text-[11px] font-semibold text-zinc-800 tabular-nums whitespace-nowrap"
            >
              {effectiveZoom}%
            </button>
            <button
              type="button"
              onClick={() => setZoomMode(Math.min(200, effectiveZoom + 25))}
              aria-label="Zoom in"
              className="size-11 grid place-items-center text-zinc-700"
            >
              <ZoomIn className="size-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              savedScrollYRef.current = window.scrollY;
              setMobileDrawer('options');
            }}
            aria-label="Tool and text options"
            title="Tool and text options"
            className="size-11 rounded-lg border border-zinc-200 bg-zinc-50/70 grid place-items-center text-zinc-700"
          >
            <SlidersHorizontal className="size-4" />
          </button>
        </div>
      </div>

      {/* Desktop Top Bar (>= lg) */}
      <div className="hidden lg:flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-200 pb-3">
        <div className="min-w-0 flex flex-wrap items-center gap-2">
          <div className="min-w-0 mr-1">
            <p className="text-sm font-bold text-zinc-900 truncate max-w-[190px] sm:max-w-xs">
              {docInfo.name}
            </p>
            <p className="text-xs text-zinc-500 tabular-nums">
              {formatBytes(docInfo.size)} · {snapshot.pages.length} page
              {snapshot.pages.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isDirty) {
                setConfirmAction('reset-edits');
              }
            }}
            disabled={!isDirty}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900 border border-zinc-200 rounded-lg px-2.5 py-2 whitespace-nowrap shrink-0 disabled:opacity-40 disabled:pointer-events-none"
            title="Reset all changes back to the original uploaded PDF"
          >
            <RotateCcw className="size-3.5" /> Reset Edits
          </button>
          <button
            type="button"
            onClick={() => {
              if (isDirty) {
                setConfirmAction('change-pdf');
              } else {
                closeDocumentWorkspace();
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900 border border-zinc-200 rounded-lg px-2.5 py-2 whitespace-nowrap shrink-0"
            title="Close current document and pick another PDF"
          >
            <FileUp className="size-3.5" /> Change PDF
          </button>
        </div>

        {/* Page Nav, Zoom & Undo/Redo + Export */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
              disabled={activePageIndex === 0}
              aria-label="Previous page"
              title="Previous page"
              className="p-2 text-zinc-700 hover:bg-white rounded-l-lg disabled:opacity-35"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="px-2.5 text-xs font-semibold text-zinc-800 tabular-nums whitespace-nowrap">
              {activePageIndex + 1} / {snapshot.pages.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setActivePageIndex((i) =>
                  Math.min(snapshot.pages.length - 1, i + 1)
                )
              }
              disabled={activePageIndex >= snapshot.pages.length - 1}
              aria-label="Next page"
              title="Next page"
              className="p-2 text-zinc-700 hover:bg-white rounded-r-lg disabled:opacity-35"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => handleRotatePage(activePageIndex, 'ccw')}
              aria-label="Rotate active page counter-clockwise"
              title="Rotate active page 90° left"
              className="p-2 text-zinc-700 hover:bg-white rounded-l-lg"
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => handleRotatePage(activePageIndex, 'cw')}
              aria-label="Rotate active page clockwise"
              title="Rotate active page 90° right"
              className="p-2 text-zinc-700 hover:bg-white rounded-r-lg border-l border-zinc-200"
            >
              <RotateCw className="size-4" />
            </button>
          </div>

          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => setZoomMode(Math.max(50, effectiveZoom - 25))}
              aria-label="Zoom out"
              title="Zoom out"
              className="p-2 text-zinc-700 hover:bg-white rounded-l-lg"
            >
              <ZoomOut className="size-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomMode((prev) =>
                  prev === 'fit-width'
                    ? 'fit-page'
                    : prev === 'fit-page'
                      ? 100
                      : 'fit-width'
                )
              }
              title="Cycle Fit Width / Fit Page / 100%"
              className="px-2.5 py-2 text-xs font-semibold text-zinc-800 tabular-nums whitespace-nowrap hover:bg-white inline-flex items-center gap-1"
            >
              {zoomMode === 'fit-width' ? (
                `Fit W (${effectiveZoom}%)`
              ) : zoomMode === 'fit-page' ? (
                <>
                  <Maximize2 className="size-3" /> Fit P ({effectiveZoom}%)
                </>
              ) : (
                `${zoomMode}%`
              )}
            </button>
            <button
              type="button"
              onClick={() => setZoomMode(Math.min(200, effectiveZoom + 25))}
              aria-label="Zoom in"
              title="Zoom in"
              className="p-2 text-zinc-700 hover:bg-white rounded-r-lg"
            >
              <ZoomIn className="size-4" />
            </button>
          </div>

          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="p-2 text-zinc-700 hover:bg-white rounded-l-lg disabled:opacity-35"
            >
              <Undo2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              aria-label="Redo"
              title="Redo (Ctrl+Y)"
              className="p-2 text-zinc-700 hover:bg-white rounded-r-lg border-l border-zinc-200 disabled:opacity-35"
            >
              <Redo2 className="size-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleExportPdf()}
            disabled={exporting}
            className="btn-3d inline-flex items-center gap-2 bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-semibold rounded-lg px-4 py-2.5 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {exporting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            {exporting ? exportProgress || 'Exporting…' : 'Export & Download PDF'}
          </button>
        </div>
      </div>

      {/* Desktop Editor Actions Toolbar (hidden on mobile; mobile uses bottom dock) */}
      <div
        role="toolbar"
        aria-label="PDF editing tools"
        className="hidden lg:flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {toolsList.map((t) => {
          const Icon = t.icon;
          const isActive = activeTool === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTool(t.id);
                if (t.id !== 'select' && t.id !== 'edit-text') {
                  setSelectedId(null);
                  setEditingTextId(null);
                }
              }}
              title={t.tooltip}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                isActive
                  ? 'bg-zinc-900 text-white border-zinc-900'
                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400 hover:text-zinc-900'
              }`}
            >
              <Icon className="size-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}

        <div className="h-6 w-px bg-zinc-200 mx-0.5 shrink-0" />

        <button
          type="button"
          onClick={() => {
            setReplacingAnnotationId(null);
            setSignatureModalOpen(true);
          }}
          title="Draw, type, or upload a signature"
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border border-zinc-200 bg-white text-zinc-800 hover:border-brand hover:text-brand transition-colors"
        >
          <PenTool className="size-3.5" />
          <span>Sign</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setReplacingAnnotationId(null);
            imageInputRef.current?.click();
          }}
          title="Insert PNG, JPG or WEBP image"
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border border-zinc-200 bg-white text-zinc-800 hover:border-brand hover:text-brand transition-colors"
        >
          <ImagePlus className="size-3.5" />
          <span>Image</span>
        </button>
      </div>

      {/* Dismissible First-Use Guide */}
      {!guideDismissed && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs text-sky-950">
          <div className="flex items-start gap-2.5">
            <Info className="size-4 text-sky-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5 leading-relaxed">
              <p>
                <strong>Edit Existing Text:</strong> Click <strong>Edit Text</strong> in the toolbar (or double-click any existing text line) to change or delete words in place.
              </p>
              <p>
                <strong>Add New Text:</strong> Pick <strong>Add Text</strong> and click anywhere on the page to insert a fresh text box. Use <strong>Sign</strong> to draw, type, or upload a signature.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissGuide}
            aria-label="Dismiss editing guide"
            className="p-1 rounded-md text-sky-700 hover:bg-sky-100 shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Scanned PDF Honest Warning */}
      {activeAnalysis?.isLikelyScanned && (
        <div
          role="status"
          className="flex items-start gap-2.5 text-xs font-medium text-amber-950 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5"
        >
          <AlertCircle className="size-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Scanned or image-only PDF page detected:</strong> No selectable text layer was found on page {activePageIndex + 1}. Scanned pages require OCR to make text directly editable; you can still cover areas with <strong>Whiteout</strong> and add text using <strong>Add Text</strong>, signatures, and annotations.
          </span>
        </div>
      )}

      {/* Error & Download Confirmation Banners */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {exportedResult && (
        <div className="result-enter flex flex-wrap items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2.5 text-sm text-emerald-900">
            <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
            <span>
              Ready: <strong>{exportedResult.name}</strong> (
              {formatBytes(exportedResult.size)}) — edits preserved locally. You can keep editing or download again.
            </span>
          </div>
          <a
            href={exportedResult.url}
            download={exportedResult.name}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg px-3.5 py-2 whitespace-nowrap shrink-0"
          >
            <Download className="size-3.5" /> Download Again
          </a>
        </div>
      )}

      {/* Main 3-Pane Editor Layout */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch min-w-0">
        <PageThumbnailsSidebar
          pdfDoc={docInfo.proxy}
          pages={snapshot.pages}
          activePageIndex={activePageIndex}
          variant="sidebar"
          onSelectPage={(idx) => {
            setActivePageIndex(idx);
            setSelectedId(null);
            setEditingTextId(null);
          }}
          onRotatePage={handleRotatePage}
          onDuplicatePage={handleDuplicatePage}
          onMovePage={handleMovePage}
          onInsertBlankPage={handleInsertBlankPage}
          onRequestDeletePage={(idx) => setPendingDeletePageIdx(idx)}
        />

        {activePage && (
          <PageCanvasStage
            pdfDoc={docInfo.proxy}
            sourceBytes={docInfo.bytes}
            pageState={activePage}
            pageIndex={activePageIndex}
            assets={assets}
            activeTool={activeTool}
            selectedId={selectedId}
            editingTextId={editingTextId}
            zoomMode={zoomMode}
            defaultColor={defaultColor}
            defaultStrokeWidth={defaultStrokeWidth}
            defaultFontSize={defaultFontSize}
            defaultHighlightOpacity={defaultHighlightOpacity}
            pageNumbers={snapshot.pageNumbers}
            detectedBlocks={activeAnalysis?.blocks ?? []}
            isMobileViewport={isMobileViewport}
            onPinchZoomChange={setZoomMode}
            onPageAnalyzed={handlePageAnalyzed}
            onSelectAnnotation={setSelectedId}
            onStartEditText={(id) => {
              if (id && isMobileViewport) {
                savedScrollYRef.current = window.scrollY;
                newlyCreatedTextIdRef.current = null;
              }
              setEditingTextId(id);
            }}
            onToolUsedReturnToSelect={() => setActiveTool('select')}
            onCreateAnnotation={handleCreateAnnotation}
            onUpdateAnnotationLive={handleUpdateAnnotation}
            onDeleteAnnotation={deleteAnnotationById}
            onEffectiveScaleChange={setEffectiveZoom}
          />
        )}

        <PropertiesPanel
          activeTool={activeTool}
          selectedAnnotation={selectedAnnotation}
          assets={assets}
          defaultColor={defaultColor}
          defaultStrokeWidth={defaultStrokeWidth}
          defaultFontSize={defaultFontSize}
          defaultHighlightOpacity={defaultHighlightOpacity}
          pageNumbers={snapshot.pageNumbers}
          currentPageNumber={activePageIndex + 1}
          totalPages={snapshot.pages.length}
          detectedBlocksCount={activeAnalysis?.blocks.length ?? 0}
          isLikelyScannedPage={Boolean(activeAnalysis?.isLikelyScanned)}
          variant="sidebar"
          onChangeDefaultColor={setDefaultColor}
          onChangeDefaultStrokeWidth={setDefaultStrokeWidth}
          onChangeDefaultFontSize={setDefaultFontSize}
          onChangeDefaultHighlightOpacity={setDefaultHighlightOpacity}
          onUpdateAnnotation={handleUpdateAnnotation}
          onDeleteSelected={deleteSelectedAnnotation}
          onDuplicateSelected={handleDuplicateSelected}
          onReplaceSelectedImage={(kind) => {
            if (!selectedAnnotation) return;
            setReplacingAnnotationId(selectedAnnotation.id);
            if (kind === 'signature') {
              setSignatureModalOpen(true);
            } else {
              imageInputRef.current?.click();
            }
          }}
          onChangePageNumbers={handleChangePageNumbers}
        />
      </div>

      {/* Mobile Sticky Bottom Dock (< lg) */}
      <MobileBottomControls
        activeTool={activeTool}
        selectedAnnotation={selectedAnnotation}
        pageCount={snapshot.pages.length}
        activePageIndex={activePageIndex}
        onSelectTool={(t) => {
          setActiveTool(t);
          if (t !== 'select' && t !== 'edit-text') {
            setSelectedId(null);
            setEditingTextId(null);
          }
        }}
        onOpenSignature={() => {
          setReplacingAnnotationId(null);
          setSignatureModalOpen(true);
        }}
        onOpenImagePicker={() => {
          setReplacingAnnotationId(null);
          imageInputRef.current?.click();
        }}
        onOpenPagesDrawer={() => {
          savedScrollYRef.current = window.scrollY;
          setMobileDrawer('pages');
        }}
        onOpenOptionsDrawer={() => {
          savedScrollYRef.current = window.scrollY;
          setMobileDrawer('options');
        }}
        onEditSelectedText={() => {
          if (selectedId) {
            savedScrollYRef.current = window.scrollY;
            newlyCreatedTextIdRef.current = null;
            setEditingTextId(selectedId);
          }
        }}
        onDuplicateSelected={handleDuplicateSelected}
        onDeleteSelected={deleteSelectedAnnotation}
      />

      {/* Local Browser Privacy Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 text-[11px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="size-3 text-emerald-600 shrink-0" />
          Your PDF is processed locally in your browser. The document is not uploaded to our editing server.
        </span>
        {activeAnalysis?.hasSubsetFonts && (
          <span>
            Page uses embedded/subset fonts; edited existing text renders cleanly with compatible PDF standard fonts.
          </span>
        )}
      </div>

      {/* Signature Modal */}
      <SignatureModal
        open={signatureModalOpen}
        savedSignatures={savedSignatures}
        onClose={() => {
          setSignatureModalOpen(false);
          setReplacingAnnotationId(null);
        }}
        onSelectSignature={(asset) => placeAssetOnActivePage(asset)}
        onCreateSignature={(asset) => placeAssetOnActivePage(asset)}
        onDeleteSavedSignature={(assetId) =>
          setAssets((prev) => {
            const copy = { ...prev };
            delete copy[assetId];
            return copy;
          })
        }
      />

      {/* Delete Page Confirmation Dialog */}
      {pendingDeletePageIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <h3 className="text-base font-bold text-zinc-900">
              Delete Page {pendingDeletePageIdx + 1}?
            </h3>
            <p className="text-sm text-zinc-600">
              This will remove page {pendingDeletePageIdx + 1} and any annotations
              placed on it from your edited PDF. You can still Undo this action.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDeletePageIdx(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeletePage}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Delete Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discard / Reset Changes Confirmation Dialog */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <h3 className="text-base font-bold text-zinc-900">
              {confirmAction === 'reset-edits'
                ? 'Reset all edits on this PDF?'
                : 'Discard current PDF edits?'}
            </h3>
            <p className="text-sm text-zinc-600">
              {confirmAction === 'reset-edits'
                ? `This restores "${docInfo.name}" to its original pages and clears your annotations. You can Undo this reset if needed.`
                : `You have unsaved edits on "${docInfo.name}". Closing this file will clear your current annotations and page changes.`}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-xs font-semibold text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={
                  confirmAction === 'reset-edits'
                    ? resetCurrentDocumentEdits
                    : closeDocumentWorkspace
                }
                className="px-4 py-2 text-xs font-semibold text-white bg-brand hover:bg-brand-dark rounded-lg"
              >
                {confirmAction === 'reset-edits'
                  ? 'Reset Edits'
                  : 'Discard & Change PDF'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Keyboard-Safe Text Editor Sheet (< lg) */}
      {isMobileViewport && activeMobileEditingAnnotation && (
        <MobileTextEditorSheet
          annotation={activeMobileEditingAnnotation}
          onSave={(updated) => {
            newlyCreatedTextIdRef.current = null;
            handleUpdateAnnotation(updated, true);
            setEditingTextId(null);
            if (savedScrollYRef.current !== null) {
              const y = savedScrollYRef.current;
              savedScrollYRef.current = null;
              window.requestAnimationFrame(() => window.scrollTo({ top: y }));
            }
          }}
          onCancel={() => {
            const activeEditId = editingTextId;
            setEditingTextId(null);
            if (
              activeEditId &&
              newlyCreatedTextIdRef.current === activeEditId &&
              past.length > 0
            ) {
              newlyCreatedTextIdRef.current = null;
              const prevSnap = past[past.length - 1];
              setPast((p) => p.slice(0, -1));
              setSnapshot(prevSnap);
              setSelectedId(null);
            } else {
              newlyCreatedTextIdRef.current = null;
            }
            if (savedScrollYRef.current !== null) {
              const y = savedScrollYRef.current;
              savedScrollYRef.current = null;
              window.requestAnimationFrame(() => window.scrollTo({ top: y }));
            }
          }}
          onDelete={(id) => {
            newlyCreatedTextIdRef.current = null;
            deleteAnnotationById(id);
            setEditingTextId(null);
            if (savedScrollYRef.current !== null) {
              const y = savedScrollYRef.current;
              savedScrollYRef.current = null;
              window.requestAnimationFrame(() => window.scrollTo({ top: y }));
            }
          }}
        />
      )}

      {/* Mobile Collapsible Pages Drawer (< lg) */}
      {mobileDrawer === 'pages' && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-zinc-950/55 flex items-end sm:items-center justify-center p-2.5"
          role="dialog"
          aria-modal="true"
          aria-label="Manage PDF pages"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-md max-h-[84dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 shrink-0">
              <span className="text-sm font-bold text-zinc-900">
                Pages ({snapshot.pages.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawer(null);
                  if (savedScrollYRef.current !== null) {
                    const y = savedScrollYRef.current;
                    savedScrollYRef.current = null;
                    window.requestAnimationFrame(() => window.scrollTo({ top: y }));
                  }
                }}
                className="min-h-[44px] px-3 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-700"
              >
                Done
              </button>
            </div>
            <div className="p-3 overflow-y-auto flex-1">
              <PageThumbnailsSidebar
                pdfDoc={docInfo.proxy}
                pages={snapshot.pages}
                activePageIndex={activePageIndex}
                variant="drawer"
                onSelectPage={(idx) => {
                  setActivePageIndex(idx);
                  setSelectedId(null);
                  setEditingTextId(null);
                  setMobileDrawer(null);
                  savedScrollYRef.current = null;
                }}
                onRotatePage={handleRotatePage}
                onDuplicatePage={handleDuplicatePage}
                onMovePage={handleMovePage}
                onInsertBlankPage={handleInsertBlankPage}
                onRequestDeletePage={(idx) => {
                  setMobileDrawer(null);
                  setPendingDeletePageIdx(idx);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Collapsible Options Drawer (< lg) */}
      {mobileDrawer === 'options' && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-zinc-950/55 flex items-end sm:items-center justify-center p-2.5"
          role="dialog"
          aria-modal="true"
          aria-label="Tool and selection options"
        >
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-md max-h-[84dvh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-zinc-200 shrink-0">
              <span className="text-sm font-bold text-zinc-900">
                {selectedAnnotation ? 'Selected Item Options' : 'Tool Options'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawer(null);
                  if (savedScrollYRef.current !== null) {
                    const y = savedScrollYRef.current;
                    savedScrollYRef.current = null;
                    window.requestAnimationFrame(() => window.scrollTo({ top: y }));
                  }
                }}
                className="min-h-[44px] px-3 rounded-xl bg-zinc-900 text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
            <div className="p-3 overflow-y-auto flex-1">
              <PropertiesPanel
                activeTool={activeTool}
                selectedAnnotation={selectedAnnotation}
                assets={assets}
                defaultColor={defaultColor}
                defaultStrokeWidth={defaultStrokeWidth}
                defaultFontSize={defaultFontSize}
                defaultHighlightOpacity={defaultHighlightOpacity}
                pageNumbers={snapshot.pageNumbers}
                currentPageNumber={activePageIndex + 1}
                totalPages={snapshot.pages.length}
                detectedBlocksCount={activeAnalysis?.blocks.length ?? 0}
                isLikelyScannedPage={Boolean(activeAnalysis?.isLikelyScanned)}
                variant="drawer"
                onChangeDefaultColor={setDefaultColor}
                onChangeDefaultStrokeWidth={setDefaultStrokeWidth}
                onChangeDefaultFontSize={setDefaultFontSize}
                onChangeDefaultHighlightOpacity={setDefaultHighlightOpacity}
                onUpdateAnnotation={handleUpdateAnnotation}
                onDeleteSelected={() => {
                  deleteSelectedAnnotation();
                  setMobileDrawer(null);
                }}
                onDuplicateSelected={() => {
                  handleDuplicateSelected();
                  setMobileDrawer(null);
                }}
                onReplaceSelectedImage={(kind) => {
                  if (!selectedAnnotation) return;
                  setMobileDrawer(null);
                  setReplacingAnnotationId(selectedAnnotation.id);
                  if (kind === 'signature') {
                    setSignatureModalOpen(true);
                  } else {
                    imageInputRef.current?.click();
                  }
                }}
                onChangePageNumbers={handleChangePageNumbers}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
