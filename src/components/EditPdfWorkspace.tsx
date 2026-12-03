import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  Eraser,
  FileUp,
  Highlighter,
  ImagePlus,
  LoaderCircle,
  Minus,
  MousePointer2,
  MoveUpRight,
  Pencil,
  PenTool,
  Redo2,
  RotateCcw,
  RotateCw,
  Square,
  Type,
  Underline,
  Undo2,
  Upload,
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
  PageNumbersConfig,
  PdfAnnotation,
} from '../utils/pdfEditorTypes';
import {
  createAnnotationId,
  normalizeRotation,
  rotateAnnotationNormalized,
} from '../utils/pdfEditorTypes';
import { PageCanvasStage } from './pdf-editor/PageCanvasStage';
import { PageThumbnailsSidebar } from './pdf-editor/PageThumbnailsSidebar';
import { PropertiesPanel } from './pdf-editor/PropertiesPanel';
import { SignatureModal } from './pdf-editor/SignatureModal';

const MAX_HISTORY = 50;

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

  const [docInfo, setDocInfo] = useState<LoadedDocInfo | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Document editing state + Undo / Redo stacks
  const [snapshot, setSnapshot] = useState<EditorDocumentSnapshot>({
    pages: [],
    pageNumbers: { enabled: false, startNumber: 1, position: 'bottom-center' },
  });
  const [past, setPast] = useState<EditorDocumentSnapshot[]>([]);
  const [future, setFuture] = useState<EditorDocumentSnapshot[]>([]);
  const [assets, setAssets] = useState<Record<string, EditorAsset>>({});
  const [isDirty, setIsDirty] = useState(false);

  // UI & active tool state
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [activeTool, setActiveTool] = useState<EditorToolMode>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [zoomPercent, setZoomPercent] = useState<number | 'fit'>('fit');
  const [effectiveZoom, setEffectiveZoom] = useState(100);

  // Tool defaults
  const [defaultColor, setDefaultColor] = useState('#111827');
  const [defaultStrokeWidth, setDefaultStrokeWidth] = useState(2.5);
  const [defaultFontSize, setDefaultFontSize] = useState(16);
  const [defaultHighlightOpacity, setDefaultHighlightOpacity] = useState(0.35);

  // Modals / dialogs
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [replacingAnnotationId, setReplacingAnnotationId] = useState<string | null>(null);
  const [pendingDeletePageIdx, setPendingDeletePageIdx] = useState<number | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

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

  const selectedAnnotation = useMemo(() => {
    if (!activePage || !selectedId) return null;
    return activePage.annotations.find((a) => a.id === selectedId) ?? null;
  }, [activePage, selectedId]);

  // Warn before closing tab with unsaved edits
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // Cleanup PDF.js proxy and exported blob URL on unmount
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

  const deleteSelectedAnnotation = useCallback(() => {
    if (!selectedId || !activePage) return;
    const nextPages = snapshot.pages.map((p, idx) =>
      idx === activePageIndex
        ? { ...p, annotations: p.annotations.filter((a) => a.id !== selectedId) }
        : p
    );
    commitSnapshot({ ...snapshot, pages: nextPages });
    setSelectedId(null);
    setEditingTextId(null);
  }, [selectedId, activePage, activePageIndex, snapshot, commitSnapshot]);

  // Global keyboard shortcuts when document open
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
      // PDF.js transfers buffer if passed directly unless sliced for reuse in pdf-lib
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
      setZoomPercent('fit');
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

  function resetWorkspace() {
    clearExportResult();
    setDocInfo(null);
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
    setConfirmResetOpen(false);
  }

  function handleCreateAnnotation(ann: PdfAnnotation) {
    if (!activePage) return;
    const nextPages = snapshot.pages.map((p, idx) =>
      idx === activePageIndex
        ? { ...p, annotations: [...p.annotations, ann] }
        : p
    );
    commitSnapshot({ ...snapshot, pages: nextPages });
    setSelectedId(ann.id);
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
    if (!selectedAnnotation || !activePage) return;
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
      if (selectedAnnotation.type === 'underline') {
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

      // Trigger download immediately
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
    { id: 'select', label: 'Select', icon: MousePointer2, tooltip: 'Select, move & resize' },
    { id: 'text', label: 'Text', icon: Type, tooltip: 'Add text overlay box' },
    { id: 'highlight', label: 'Highlight', icon: Highlighter, tooltip: 'Highlight area' },
    { id: 'underline', label: 'Underline', icon: Underline, tooltip: 'Add underline' },
    { id: 'draw', label: 'Draw', icon: Pencil, tooltip: 'Freehand pen drawing' },
    { id: 'rect', label: 'Rectangle', icon: Square, tooltip: 'Draw rectangle outline' },
    { id: 'ellipse', label: 'Circle', icon: Circle, tooltip: 'Draw circle or oval' },
    { id: 'line', label: 'Line', icon: Minus, tooltip: 'Draw straight line' },
    { id: 'arrow', label: 'Arrow', icon: MoveUpRight, tooltip: 'Draw arrow pointer' },
    { id: 'whiteout', label: 'Whiteout', icon: Eraser, tooltip: 'Cover visually with white box' },
  ];

  if (!docInfo) {
    return (
      <div className="panel-3d bg-white border border-zinc-200 rounded-3xl p-4 sm:p-8 max-w-4xl mx-auto">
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
          className={`w-full border-2 border-dashed rounded-2xl py-14 sm:py-20 px-6 flex flex-col items-center text-center gap-3 transition-colors cursor-pointer ${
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
          <span className="text-sm text-zinc-500 max-w-md">
            Add text overlays, signatures, images, highlights, shapes, and reorder or
            rotate pages — 100% locally in your browser with zero uploads.
          </span>
          <span className="btn-3d mt-2 inline-flex items-center gap-2 bg-brand text-white text-sm font-semibold rounded-full px-7 py-3">
            Select PDF File
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
          >
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-3 sm:p-4 space-y-3">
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

      {/* Document Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3">
        <div className="min-w-0 flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-zinc-900 truncate max-w-[200px] sm:max-w-xs">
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
                setConfirmResetOpen(true);
              } else {
                resetWorkspace();
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900 border border-zinc-200 rounded-lg px-2.5 py-1.5 whitespace-nowrap shrink-0"
            title="Close current document and pick another PDF"
          >
            <FileUp className="size-3.5" /> Change PDF
          </button>
        </div>

        {/* Page Nav, Zoom & Undo/Redo + Export */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Page navigation */}
          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
              disabled={activePageIndex === 0}
              aria-label="Previous page"
              title="Previous page"
              className="p-1.5 text-zinc-700 hover:bg-white rounded-l-lg disabled:opacity-35"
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
              className="p-1.5 text-zinc-700 hover:bg-white rounded-r-lg disabled:opacity-35"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Active Page Quick Rotate */}
          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => handleRotatePage(activePageIndex, 'ccw')}
              aria-label="Rotate active page counter-clockwise"
              title="Rotate active page 90° left"
              className="p-1.5 text-zinc-700 hover:bg-white rounded-l-lg"
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => handleRotatePage(activePageIndex, 'cw')}
              aria-label="Rotate active page clockwise"
              title="Rotate active page 90° right"
              className="p-1.5 text-zinc-700 hover:bg-white rounded-r-lg border-l border-zinc-200"
            >
              <RotateCw className="size-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={() => setZoomPercent(Math.max(50, effectiveZoom - 25))}
              aria-label="Zoom out"
              title="Zoom out"
              className="p-1.5 text-zinc-700 hover:bg-white rounded-l-lg"
            >
              <ZoomOut className="size-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomPercent((prev) => (prev === 'fit' ? 100 : 'fit'))
              }
              title="Toggle Fit width / 100%"
              className="px-2 text-xs font-semibold text-zinc-800 tabular-nums whitespace-nowrap hover:bg-white py-1"
            >
              {zoomPercent === 'fit' ? `Fit (${effectiveZoom}%)` : `${zoomPercent}%`}
            </button>
            <button
              type="button"
              onClick={() => setZoomPercent(Math.min(200, effectiveZoom + 25))}
              aria-label="Zoom in"
              title="Zoom in"
              className="p-1.5 text-zinc-700 hover:bg-white rounded-r-lg"
            >
              <ZoomIn className="size-4" />
            </button>
          </div>

          {/* Undo & Redo */}
          <div className="flex items-center border border-zinc-200 rounded-lg bg-zinc-50/70">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="p-1.5 text-zinc-700 hover:bg-white rounded-l-lg disabled:opacity-35"
            >
              <Undo2 className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              aria-label="Redo"
              title="Redo (Ctrl+Y)"
              className="p-1.5 text-zinc-700 hover:bg-white rounded-r-lg border-l border-zinc-200 disabled:opacity-35"
            >
              <Redo2 className="size-4" />
            </button>
          </div>

          {/* Primary Export CTA */}
          <button
            type="button"
            onClick={() => void handleExportPdf()}
            disabled={exporting}
            className="btn-3d inline-flex items-center gap-2 bg-brand hover:bg-brand-dark text-white text-xs sm:text-sm font-semibold rounded-lg px-4 py-2 whitespace-nowrap shrink-0 disabled:opacity-60"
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

      {/* Editor Actions Toolbar */}
      <div
        role="toolbar"
        aria-label="PDF editing tools"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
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
                if (t.id !== 'select') {
                  setSelectedId(null);
                  setEditingTextId(null);
                }
              }}
              title={t.tooltip}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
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
          title="Draw or upload a signature"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border border-zinc-200 bg-white text-zinc-800 hover:border-brand hover:text-brand transition-colors"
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
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border border-zinc-200 bg-white text-zinc-800 hover:border-brand hover:text-brand transition-colors"
        >
          <ImagePlus className="size-3.5" />
          <span>Image</span>
        </button>
      </div>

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
              {formatBytes(exportedResult.size)})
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
      <div className="flex flex-col lg:flex-row gap-3 items-stretch">
        <PageThumbnailsSidebar
          pdfDoc={docInfo.proxy}
          pages={snapshot.pages}
          activePageIndex={activePageIndex}
          onSelectPage={(idx) => {
            setActivePageIndex(idx);
            setSelectedId(null);
            setEditingTextId(null);
          }}
          onRotatePage={handleRotatePage}
          onDuplicatePage={handleDuplicatePage}
          onMovePage={handleMovePage}
          onRequestDeletePage={(idx) => setPendingDeletePageIdx(idx)}
        />

        {activePage && (
          <PageCanvasStage
            pdfDoc={docInfo.proxy}
            pageState={activePage}
            pageIndex={activePageIndex}
            assets={assets}
            activeTool={activeTool}
            selectedId={selectedId}
            editingTextId={editingTextId}
            zoomPercent={zoomPercent}
            defaultColor={defaultColor}
            defaultStrokeWidth={defaultStrokeWidth}
            defaultFontSize={defaultFontSize}
            defaultHighlightOpacity={defaultHighlightOpacity}
            pageNumbers={snapshot.pageNumbers}
            onSelectAnnotation={setSelectedId}
            onStartEditText={setEditingTextId}
            onToolUsedReturnToSelect={() => setActiveTool('select')}
            onCreateAnnotation={handleCreateAnnotation}
            onUpdateAnnotationLive={handleUpdateAnnotation}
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

      {/* Discard Unsaved Changes Confirmation Dialog */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <h3 className="text-base font-bold text-zinc-900">
              Discard current PDF edits?
            </h3>
            <p className="text-sm text-zinc-600">
              You have unsaved edits on <strong>{docInfo.name}</strong>. Closing this
              file will clear your current annotations and page changes.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-700 border border-zinc-200 rounded-lg hover:bg-zinc-50"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={resetWorkspace}
                className="px-4 py-2 text-xs font-semibold text-white bg-brand hover:bg-brand-dark rounded-lg"
              >
                Discard & Change PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
