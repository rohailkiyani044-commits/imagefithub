import { useState } from 'react';
import {
  Circle,
  CopyPlus,
  Eraser,
  FileText,
  Highlighter,
  ImagePlus,
  Layers,
  Minus,
  MousePointer2,
  MoveUpRight,
  Paintbrush,
  Pencil,
  PenTool,
  SlidersHorizontal,
  Square,
  StickyNote,
  Strikethrough,
  Trash2,
  Type,
  Underline,
  X,
} from 'lucide-react';
import type { EditorToolMode, PdfAnnotation } from '../../utils/pdfEditorTypes';

interface MobileBottomControlsProps {
  activeTool: EditorToolMode;
  selectedAnnotation: PdfAnnotation | null;
  pageCount: number;
  activePageIndex: number;
  onSelectTool: (tool: EditorToolMode) => void;
  onOpenSignature: () => void;
  onOpenImagePicker: () => void;
  onOpenPagesDrawer: () => void;
  onOpenOptionsDrawer: () => void;
  onEditSelectedText: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
}

const ANNOTATE_TOOLS: Array<{
  id: EditorToolMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'highlight', label: 'Highlight', icon: Highlighter },
  { id: 'underline', label: 'Underline', icon: Underline },
  { id: 'strikethrough', label: 'Strike', icon: Strikethrough },
  { id: 'note', label: 'Note', icon: StickyNote },
  { id: 'whiteout', label: 'Whiteout', icon: Eraser },
];

const DRAW_TOOLS: Array<{
  id: EditorToolMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'draw', label: 'Pen', icon: Pencil },
  { id: 'marker', label: 'Marker', icon: Paintbrush },
  { id: 'rect', label: 'Rectangle', icon: Square },
  { id: 'ellipse', label: 'Circle', icon: Circle },
  { id: 'line', label: 'Line', icon: Minus },
  { id: 'arrow', label: 'Arrow', icon: MoveUpRight },
];

export function MobileBottomControls({
  activeTool,
  selectedAnnotation,
  pageCount,
  activePageIndex,
  onSelectTool,
  onOpenSignature,
  onOpenImagePicker,
  onOpenPagesDrawer,
  onOpenOptionsDrawer,
  onEditSelectedText,
  onDuplicateSelected,
  onDeleteSelected,
}: MobileBottomControlsProps) {
  const [openGroup, setOpenGroup] = useState<'annotate' | 'draw' | null>(null);

  const isAnnotateActive = ANNOTATE_TOOLS.some((t) => t.id === activeTool);
  const isDrawActive = DRAW_TOOLS.some((t) => t.id === activeTool);

  return (
    <div className="lg:hidden sticky bottom-0 z-30 -mx-3 sm:-mx-4 px-2.5 pt-2 pb-2 bg-white/95 backdrop-blur border-t border-zinc-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] space-y-2">
      {/* Expandable Annotate / Draw Tool Sheet */}
      {openGroup && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-800">
              {openGroup === 'annotate' ? 'Annotate PDF' : 'Draw & Shapes'}
            </span>
            <button
              type="button"
              onClick={() => setOpenGroup(null)}
              aria-label="Close tool group"
              className="size-8 rounded-lg grid place-items-center text-zinc-500 hover:bg-zinc-200/70"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(openGroup === 'annotate' ? ANNOTATE_TOOLS : DRAW_TOOLS).map((t) => {
              const Icon = t.icon;
              const active = activeTool === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectTool(t.id);
                    setOpenGroup(null);
                  }}
                  aria-pressed={active}
                  className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    active
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Contextual quick-actions strip when an item is selected on mobile */}
      {selectedAnnotation && (
        <div className="flex items-center justify-between gap-1.5 rounded-xl bg-zinc-900 text-white px-2.5 py-1.5">
          <div className="flex items-center gap-1 min-w-0">
            {(selectedAnnotation.type === 'existing-text' ||
              selectedAnnotation.type === 'text') && (
              <button
                type="button"
                onClick={onEditSelectedText}
                className="min-h-[40px] px-2.5 rounded-lg bg-brand text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Pencil className="size-3.5" /> Edit
              </button>
            )}
            <button
              type="button"
              onClick={onOpenOptionsDrawer}
              className="min-h-[40px] px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="size-3.5" /> Options
            </button>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {selectedAnnotation.type !== 'existing-text' && (
              <button
                type="button"
                onClick={onDuplicateSelected}
                aria-label="Duplicate selected"
                className="size-10 rounded-lg bg-zinc-800 hover:bg-zinc-700 grid place-items-center"
              >
                <CopyPlus className="size-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onDeleteSelected}
              aria-label="Delete selected"
              className="size-10 rounded-lg bg-red-600/90 hover:bg-red-600 grid place-items-center"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* 8-Group Mobile Bottom Dock (all buttons >= 44px touch target) */}
      <nav aria-label="Mobile PDF editing toolbar" className="grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => {
            onSelectTool('select');
            setOpenGroup(null);
          }}
          aria-pressed={activeTool === 'select'}
          className={`min-h-[46px] px-1 py-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeTool === 'select'
              ? 'bg-zinc-900 text-white border-zinc-900'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <MousePointer2 className="size-4 shrink-0" />
          <span className="truncate max-w-full">Select</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTool('edit-text');
            setOpenGroup(null);
          }}
          aria-pressed={activeTool === 'edit-text'}
          className={`min-h-[46px] px-1 py-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeTool === 'edit-text'
              ? 'bg-zinc-900 text-white border-zinc-900'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <FileText className="size-4 shrink-0" />
          <span className="truncate max-w-full">Edit Text</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectTool('text');
            setOpenGroup(null);
          }}
          aria-pressed={activeTool === 'text'}
          className={`min-h-[46px] px-1 py-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeTool === 'text'
              ? 'bg-zinc-900 text-white border-zinc-900'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <Type className="size-4 shrink-0" />
          <span className="truncate max-w-full">Add Text</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setOpenGroup((g) => (g === 'annotate' ? null : 'annotate'))
          }
          aria-expanded={openGroup === 'annotate'}
          className={`min-h-[46px] px-1 py-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            isAnnotateActive || openGroup === 'annotate'
              ? 'bg-zinc-900 text-white border-zinc-900'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <Highlighter className="size-4 shrink-0" />
          <span className="truncate max-w-full">Annotate</span>
        </button>

        <button
          type="button"
          onClick={() => setOpenGroup((g) => (g === 'draw' ? null : 'draw'))}
          aria-expanded={openGroup === 'draw'}
          className={`min-h-[46px] px-1 py-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            isDrawActive || openGroup === 'draw'
              ? 'bg-zinc-900 text-white border-zinc-900'
              : 'bg-white text-zinc-700 border-zinc-200'
          }`}
        >
          <Pencil className="size-4 shrink-0" />
          <span className="truncate max-w-full">Draw</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOpenGroup(null);
            onOpenSignature();
          }}
          className="min-h-[46px] px-1 py-1 rounded-xl border border-zinc-200 bg-white text-zinc-800 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
        >
          <PenTool className="size-4 shrink-0" />
          <span className="truncate max-w-full">Sign</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOpenGroup(null);
            onOpenImagePicker();
          }}
          className="min-h-[46px] px-1 py-1 rounded-xl border border-zinc-200 bg-white text-zinc-800 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold"
        >
          <ImagePlus className="size-4 shrink-0" />
          <span className="truncate max-w-full">Image</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOpenGroup(null);
            onOpenPagesDrawer();
          }}
          className="min-h-[46px] px-1 py-1 rounded-xl border border-zinc-200 bg-white text-zinc-800 flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold tabular-nums"
        >
          <Layers className="size-4 shrink-0" />
          <span className="truncate max-w-full">
            Pages {activePageIndex + 1}/{pageCount}
          </span>
        </button>
      </nav>
    </div>
  );
}
