import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CopyPlus,
  FilePlus2,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { EditorPageState } from '../../utils/pdfEditorTypes';
import { normalizeRotation } from '../../utils/pdfEditorTypes';

interface PageThumbnailsSidebarProps {
  pdfDoc: PDFDocumentProxy;
  pages: EditorPageState[];
  activePageIndex: number;
  onSelectPage: (index: number) => void;
  onRotatePage: (index: number, direction: 'cw' | 'ccw') => void;
  onDuplicatePage: (index: number) => void;
  onMovePage: (fromIndex: number, toIndex: number) => void;
  onInsertBlankPage: (afterIndex: number) => void;
  onRequestDeletePage: (index: number) => void;
  variant?: 'sidebar' | 'drawer';
}

function PageThumbnailCard({
  pdfDoc,
  pageState,
  index,
  total,
  isActive,
  onSelect,
  onRotate,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onDelete,
  onDragStartIndex,
  onDropOnIndex,
}: {
  pdfDoc: PDFDocumentProxy;
  pageState: EditorPageState;
  index: number;
  total: number;
  isActive: boolean;
  onSelect: () => void;
  onRotate: (direction: 'cw' | 'ccw') => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  onDragStartIndex: (idx: number) => void;
  onDropOnIndex: (targetIdx: number) => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(index < 6 || isActive);

  useEffect(() => {
    if (isActive) {
      setIsVisible(true);
    }
  }, [isActive]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || isVisible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;

    async function renderThumb() {
      const canvas = canvasRef.current;
      if (!canvas) return;

      if (pageState.sourcePageIndex < 0) {
        const w = pageState.blankWidthPts || 612;
        const h = pageState.blankHeightPts || 792;
        const swapped = pageState.rotationDelta === 90 || pageState.rotationDelta === 270;
        const visW = swapped ? h : w;
        const visH = swapped ? w : h;
        const targetW = 140;
        const scale = targetW / Math.max(1, visW);
        canvas.width = Math.max(1, Math.floor(visW * scale));
        canvas.height = Math.max(1, Math.floor(visH * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        setRendered(true);
        return;
      }

      try {
        const page = await pdfDoc.getPage(pageState.sourcePageIndex + 1);
        if (cancelled) return;
        const rot = normalizeRotation(page.rotate + pageState.rotationDelta);
        const baseViewport = page.getViewport({ scale: 1, rotation: rot });
        const targetWidth = 140;
        const scale = targetWidth / Math.max(1, baseViewport.width);
        const viewport = page.getViewport({ scale, rotation: rot });

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        if (!ctx || cancelled) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({ canvas, canvasContext: ctx, viewport });
        await renderTask.promise;
        if (!cancelled) setRendered(true);
      } catch {
        // Swallow cancelled thumbnail render errors safely
      }
    }

    setRendered(false);
    void renderThumb();

    return () => {
      cancelled = true;
      try {
        renderTask?.cancel();
      } catch {
        // Ignore cancellation cleanup errors
      }
    };
  }, [
    isVisible,
    pdfDoc,
    pageState.sourcePageIndex,
    pageState.rotationDelta,
    pageState.blankWidthPts,
    pageState.blankHeightPts,
  ]);

  return (
    <div
      ref={cardRef}
      draggable={total > 1}
      onDragStart={() => onDragStartIndex(index)}
      onDragOver={(e) => {
        if (total > 1) e.preventDefault();
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDropOnIndex(index);
      }}
      className="group rounded-xl border p-2 transition-colors shrink-0 w-full border-zinc-200 bg-white hover:border-zinc-300 data-[active=true]:border-brand data-[active=true]:bg-rose-50/40 data-[active=true]:ring-1 data-[active=true]:ring-brand/40"
      data-active={isActive}
    >
      <button
        type="button"
        onClick={onSelect}
        className="w-full flex flex-col items-center gap-1.5 text-left"
        aria-label={`Select page ${index + 1}`}
      >
        <div className="w-full h-36 lg:h-40 bg-zinc-100 rounded-lg overflow-hidden grid place-items-center border border-zinc-200/70 relative">
          <canvas
            ref={canvasRef}
            className={`max-w-full max-h-full object-contain transition-opacity ${
              rendered ? 'opacity-100' : 'opacity-40'
            }`}
          />
          {pageState.sourcePageIndex < 0 && (
            <span className="text-[10px] font-medium text-zinc-400 absolute bottom-1.5">
              Blank page
            </span>
          )}
        </div>
        <div className="w-full flex items-center justify-between text-xs px-0.5 tabular-nums">
          <span className={`font-semibold ${isActive ? 'text-brand' : 'text-zinc-700'}`}>
            Page {index + 1}
          </span>
          {pageState.annotations.length > 0 && (
            <span className="text-[11px] text-zinc-500">
              {pageState.annotations.length} edit{pageState.annotations.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </button>

      <div className="mt-2 pt-1.5 border-t border-zinc-100 flex items-center justify-between gap-0.5">
        <button
          type="button"
          onClick={() => onRotate('ccw')}
          title="Rotate 90° counter-clockwise"
          aria-label={`Rotate page ${index + 1} counter-clockwise`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 min-w-[28px] min-h-[28px] grid place-items-center"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onRotate('cw')}
          title="Rotate 90° clockwise"
          aria-label={`Rotate page ${index + 1} clockwise`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 min-w-[28px] min-h-[28px] grid place-items-center"
        >
          <RotateCw className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          title="Move page up"
          aria-label={`Move page ${index + 1} earlier`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 disabled:pointer-events-none min-w-[28px] min-h-[28px] grid place-items-center"
        >
          <ArrowUp className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          title="Move page down"
          aria-label={`Move page ${index + 1} later`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 disabled:pointer-events-none min-w-[28px] min-h-[28px] grid place-items-center"
        >
          <ArrowDown className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          title="Duplicate page"
          aria-label={`Duplicate page ${index + 1}`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 min-w-[28px] min-h-[28px] grid place-items-center"
        >
          <CopyPlus className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={total <= 1}
          title={total <= 1 ? 'Cannot delete the last remaining page' : 'Delete page'}
          aria-label={`Delete page ${index + 1}`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none min-w-[28px] min-h-[28px] grid place-items-center"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

export function PageThumbnailsSidebar({
  pdfDoc,
  pages,
  activePageIndex,
  onSelectPage,
  onRotatePage,
  onDuplicatePage,
  onMovePage,
  onInsertBlankPage,
  onRequestDeletePage,
  variant = 'sidebar',
}: PageThumbnailsSidebarProps) {
  const dragSourceRef = useRef<number | null>(null);
  const isDrawer = variant === 'drawer';

  return (
    <aside
      aria-label="PDF pages"
      className={
        isDrawer
          ? 'flex flex-col gap-3 w-full'
          : 'hidden lg:flex bg-zinc-50 border border-zinc-200 rounded-2xl p-3 flex-col gap-2 lg:w-56 lg:max-h-[780px] shrink-0'
      }
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 tabular-nums">
          Pages ({pages.length})
        </span>
        <button
          type="button"
          onClick={() => onInsertBlankPage(activePageIndex)}
          title="Insert blank page after active page"
          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-zinc-700 hover:border-brand hover:text-brand whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="size-3.5" /> Blank Page
        </button>
      </div>

      <div
        className={
          isDrawer
            ? 'grid grid-cols-2 sm:grid-cols-3 gap-2.5 pb-1'
            : 'flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto pb-1 lg:pb-0 lg:pr-1'
        }
      >
        {pages.map((pageState, idx) => (
          <PageThumbnailCard
            key={pageState.id}
            pdfDoc={pdfDoc}
            pageState={pageState}
            index={idx}
            total={pages.length}
            isActive={idx === activePageIndex}
            onSelect={() => onSelectPage(idx)}
            onRotate={(dir) => onRotatePage(idx, dir)}
            onDuplicate={() => onDuplicatePage(idx)}
            onMoveUp={() => idx > 0 && onMovePage(idx, idx - 1)}
            onMoveDown={() => idx < pages.length - 1 && onMovePage(idx, idx + 1)}
            onDelete={() => onRequestDeletePage(idx)}
            onDragStartIndex={(from) => {
              dragSourceRef.current = from;
            }}
            onDropOnIndex={(to) => {
              const from = dragSourceRef.current;
              dragSourceRef.current = null;
              if (from !== null && from !== to) {
                onMovePage(from, to);
              }
            }}
          />
        ))}
      </div>
    </aside>
  );
}
