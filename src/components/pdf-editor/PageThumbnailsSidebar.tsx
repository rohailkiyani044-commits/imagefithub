import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CopyPlus,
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
  onRequestDeletePage: (index: number) => void;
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;

    async function renderThumb() {
      const canvas = canvasRef.current;
      if (!canvas) return;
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
  }, [pdfDoc, pageState.sourcePageIndex, pageState.rotationDelta]);

  return (
    <div
      draggable={total > 1}
      onDragStart={() => onDragStartIndex(index)}
      onDragOver={(e) => {
        if (total > 1) e.preventDefault();
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDropOnIndex(index);
      }}
      className={`group rounded-xl border p-2 transition-colors shrink-0 w-36 lg:w-full ${
        isActive
          ? 'border-brand bg-rose-50/40 ring-1 ring-brand/40'
          : 'border-zinc-200 bg-white hover:border-zinc-300'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="w-full flex flex-col items-center gap-1.5 text-left"
        aria-label={`Select page ${index + 1}`}
      >
        <div className="w-full h-36 lg:h-40 bg-zinc-100 rounded-lg overflow-hidden grid place-items-center border border-zinc-200/70">
          <canvas
            ref={canvasRef}
            className={`max-w-full max-h-full object-contain transition-opacity ${
              rendered ? 'opacity-100' : 'opacity-40'
            }`}
          />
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
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
        >
          <RotateCcw className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onRotate('cw')}
          title="Rotate 90° clockwise"
          aria-label={`Rotate page ${index + 1} clockwise`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
        >
          <RotateCw className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          title="Move page up"
          aria-label={`Move page ${index + 1} earlier`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 disabled:pointer-events-none"
        >
          <ArrowUp className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          title="Move page down"
          aria-label={`Move page ${index + 1} later`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 disabled:pointer-events-none"
        >
          <ArrowDown className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          title="Duplicate page"
          aria-label={`Duplicate page ${index + 1}`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
        >
          <CopyPlus className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={total <= 1}
          title={total <= 1 ? 'Cannot delete the last remaining page' : 'Delete page'}
          aria-label={`Delete page ${index + 1}`}
          className="p-1.5 rounded-md text-zinc-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:pointer-events-none"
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
  onRequestDeletePage,
}: PageThumbnailsSidebarProps) {
  const dragSourceRef = useRef<number | null>(null);

  return (
    <aside
      aria-label="PDF pages"
      className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3 flex flex-col gap-2 lg:w-56 lg:max-h-[780px] shrink-0"
    >
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-600">
          Pages ({pages.length})
        </span>
        <span className="text-[11px] text-zinc-500 hidden lg:inline">
          Drag to reorder
        </span>
      </div>

      <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto pb-1 lg:pb-0 lg:pr-1">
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
