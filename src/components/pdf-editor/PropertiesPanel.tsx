import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CopyPlus,
  ImagePlus,
  Italic,
  PenTool,
  Trash2,
} from 'lucide-react';
import type {
  EditorAsset,
  EditorToolMode,
  PageNumberPosition,
  PageNumbersConfig,
  PdfAnnotation,
  PdfFontFamily,
} from '../../utils/pdfEditorTypes';

interface PropertiesPanelProps {
  activeTool: EditorToolMode;
  selectedAnnotation: PdfAnnotation | null;
  assets: Record<string, EditorAsset>;
  defaultColor: string;
  defaultStrokeWidth: number;
  defaultFontSize: number;
  defaultHighlightOpacity: number;
  pageNumbers: PageNumbersConfig;
  currentPageNumber: number;
  totalPages: number;
  onChangeDefaultColor: (color: string) => void;
  onChangeDefaultStrokeWidth: (w: number) => void;
  onChangeDefaultFontSize: (size: number) => void;
  onChangeDefaultHighlightOpacity: (opacity: number) => void;
  onUpdateAnnotation: (updated: PdfAnnotation, commitHistory?: boolean) => void;
  onDeleteSelected: () => void;
  onDuplicateSelected: () => void;
  onReplaceSelectedImage: (kind: 'signature' | 'image') => void;
  onChangePageNumbers: (cfg: PageNumbersConfig) => void;
}

const COLOR_PRESETS = [
  '#111827',
  '#e5322d',
  '#2563eb',
  '#16a34a',
  '#facc15',
  '#9333ea',
];

export function PropertiesPanel({
  activeTool,
  selectedAnnotation,
  assets,
  defaultColor,
  defaultStrokeWidth,
  defaultFontSize,
  defaultHighlightOpacity,
  pageNumbers,
  currentPageNumber,
  totalPages,
  onChangeDefaultColor,
  onChangeDefaultStrokeWidth,
  onChangeDefaultFontSize,
  onChangeDefaultHighlightOpacity,
  onUpdateAnnotation,
  onDeleteSelected,
  onDuplicateSelected,
  onReplaceSelectedImage,
  onChangePageNumbers,
}: PropertiesPanelProps) {
  const showColorControls =
    selectedAnnotation
      ? selectedAnnotation.type !== 'image' &&
        selectedAnnotation.type !== 'signature' &&
        selectedAnnotation.type !== 'whiteout'
      : activeTool !== 'select' && activeTool !== 'whiteout';

  const activeColor =
    selectedAnnotation && 'color' in selectedAnnotation
      ? selectedAnnotation.color
      : defaultColor;

  return (
    <aside
      aria-label="Properties and options"
      className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 lg:w-72 shrink-0 space-y-5"
    >
      <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            {selectedAnnotation ? `Selected: ${selectedAnnotation.type}` : 'Tool Options'}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
            Page {currentPageNumber} of {totalPages}
          </p>
        </div>
        {selectedAnnotation && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onDuplicateSelected}
              title="Duplicate selected item"
              aria-label="Duplicate selected item"
              className="p-1.5 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300"
            >
              <CopyPlus className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              title="Delete selected item"
              aria-label="Delete selected item"
              className="p-1.5 rounded-lg border border-zinc-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-200"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Text properties */}
      {selectedAnnotation?.type === 'text' && (
        <div className="space-y-3.5">
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 leading-relaxed">
            Text overlay only: adds new editable text above the page without modifying
            original embedded PDF text.
          </div>

          <label className="block">
            <span className="block text-xs font-semibold text-zinc-700 mb-1">
              Text content
            </span>
            <textarea
              rows={3}
              value={selectedAnnotation.text}
              onChange={(e) =>
                onUpdateAnnotation({ ...selectedAnnotation, text: e.target.value }, true)
              }
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-brand resize-y"
              placeholder="Type your text…"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-zinc-700 mb-1">
              Font family
            </span>
            <select
              value={selectedAnnotation.fontFamily}
              onChange={(e) =>
                onUpdateAnnotation(
                  {
                    ...selectedAnnotation,
                    fontFamily: e.target.value as PdfFontFamily,
                  },
                  true
                )
              }
              className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm focus:outline-none focus:border-brand"
            >
              <option value="helvetica">Helvetica (Sans-serif)</option>
              <option value="times">Times Roman (Serif)</option>
              <option value="courier">Courier (Monospace)</option>
            </select>
          </label>

          <label className="block">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-zinc-700">Font size</span>
              <span className="text-xs font-mono text-zinc-600 tabular-nums">
                {selectedAnnotation.fontSize}pt
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={72}
              value={selectedAnnotation.fontSize}
              onChange={(e) =>
                onUpdateAnnotation(
                  { ...selectedAnnotation, fontSize: Number(e.target.value) || 14 },
                  true
                )
              }
              className="w-full accent-brand"
            />
          </label>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    { ...selectedAnnotation, bold: !selectedAnnotation.bold },
                    true
                  )
                }
                aria-label="Toggle bold"
                title="Bold"
                className={`size-9 rounded-lg border grid place-items-center ${
                  selectedAnnotation.bold
                    ? 'border-brand bg-brand text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                }`}
              >
                <Bold className="size-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    { ...selectedAnnotation, italic: !selectedAnnotation.italic },
                    true
                  )
                }
                aria-label="Toggle italic"
                title="Italic"
                className={`size-9 rounded-lg border grid place-items-center ${
                  selectedAnnotation.italic
                    ? 'border-brand bg-brand text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                }`}
              >
                <Italic className="size-4" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              {(['left', 'center', 'right'] as const).map((align) => {
                const Icon =
                  align === 'left'
                    ? AlignLeft
                    : align === 'center'
                      ? AlignCenter
                      : AlignRight;
                return (
                  <button
                    key={align}
                    type="button"
                    onClick={() =>
                      onUpdateAnnotation({ ...selectedAnnotation, align }, true)
                    }
                    aria-label={`Align ${align}`}
                    title={`Align ${align}`}
                    className={`size-9 rounded-lg border grid place-items-center ${
                      selectedAnnotation.align === align
                        ? 'border-brand bg-brand text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                    }`}
                  >
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Default Text Size when text mode active without selection */}
      {!selectedAnnotation && activeTool === 'text' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 leading-relaxed">
            Click anywhere on the page to place a new text overlay box. Original PDF
            text streams remain unchanged.
          </div>
          <label className="block">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-zinc-700">
                Default font size
              </span>
              <span className="text-xs font-mono text-zinc-600 tabular-nums">
                {defaultFontSize}pt
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={defaultFontSize}
              onChange={(e) => onChangeDefaultFontSize(Number(e.target.value))}
              className="w-full accent-brand"
            />
          </label>
        </div>
      )}

      {/* Whiteout warning notice */}
      {(selectedAnnotation?.type === 'whiteout' ||
        (!selectedAnnotation && activeTool === 'whiteout')) && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-[11px] text-amber-900 leading-relaxed">
          <strong className="font-semibold block mb-0.5">Visual cover only</strong>
          Whiteout draws an opaque white rectangle over page areas. It is not
          cryptographic or permanent redaction.
        </div>
      )}

      {/* Color picker */}
      {showColorControls && (
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-zinc-700">Color</span>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_PRESETS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  if (selectedAnnotation && 'color' in selectedAnnotation) {
                    onUpdateAnnotation({ ...selectedAnnotation, color: hex }, true);
                  } else {
                    onChangeDefaultColor(hex);
                  }
                }}
                aria-label={`Select color ${hex}`}
                className={`size-7 rounded-full border-2 transition-transform ${
                  activeColor.toLowerCase() === hex.toLowerCase()
                    ? 'border-brand scale-110'
                    : 'border-zinc-300'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
            <label
              className="relative size-7 rounded-full border border-zinc-300 overflow-hidden cursor-pointer"
              title="Custom color"
            >
              <input
                type="color"
                value={activeColor}
                onChange={(e) => {
                  const val = e.target.value;
                  if (selectedAnnotation && 'color' in selectedAnnotation) {
                    onUpdateAnnotation({ ...selectedAnnotation, color: val }, true);
                  } else {
                    onChangeDefaultColor(val);
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
                aria-label="Custom color picker"
              />
              <span
                className="block size-full"
                style={{
                  background:
                    'conic-gradient(#ef4444, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)',
                }}
              />
            </label>
          </div>
        </div>
      )}

      {/* Stroke thickness for draw / shape / line / arrow / underline */}
      {(selectedAnnotation?.type === 'draw' ||
        selectedAnnotation?.type === 'rect' ||
        selectedAnnotation?.type === 'ellipse' ||
        selectedAnnotation?.type === 'line' ||
        selectedAnnotation?.type === 'arrow' ||
        selectedAnnotation?.type === 'underline' ||
        (!selectedAnnotation &&
          (activeTool === 'draw' ||
            activeTool === 'rect' ||
            activeTool === 'ellipse' ||
            activeTool === 'line' ||
            activeTool === 'arrow' ||
            activeTool === 'underline'))) && (
        <label className="block">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-zinc-700">
              Stroke thickness
            </span>
            <span className="text-xs font-mono text-zinc-600 tabular-nums">
              {selectedAnnotation && 'strokeWidth' in selectedAnnotation
                ? selectedAnnotation.strokeWidth
                : defaultStrokeWidth}
              pt
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={
              selectedAnnotation && 'strokeWidth' in selectedAnnotation
                ? selectedAnnotation.strokeWidth
                : defaultStrokeWidth
            }
            onChange={(e) => {
              const val = Number(e.target.value);
              if (selectedAnnotation && 'strokeWidth' in selectedAnnotation) {
                onUpdateAnnotation(
                  { ...selectedAnnotation, strokeWidth: val },
                  true
                );
              } else {
                onChangeDefaultStrokeWidth(val);
              }
            }}
            className="w-full accent-brand"
          />
        </label>
      )}

      {/* Highlight opacity */}
      {(selectedAnnotation?.type === 'highlight' ||
        (!selectedAnnotation && activeTool === 'highlight')) && (
        <label className="block">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-zinc-700">
              Highlight opacity
            </span>
            <span className="text-xs font-mono text-zinc-600 tabular-nums">
              {Math.round(
                (selectedAnnotation?.type === 'highlight'
                  ? selectedAnnotation.opacity
                  : defaultHighlightOpacity) * 100
              )}
              %
            </span>
          </div>
          <input
            type="range"
            min={15}
            max={75}
            value={Math.round(
              (selectedAnnotation?.type === 'highlight'
                ? selectedAnnotation.opacity
                : defaultHighlightOpacity) * 100
            )}
            onChange={(e) => {
              const val = Number(e.target.value) / 100;
              if (selectedAnnotation?.type === 'highlight') {
                onUpdateAnnotation({ ...selectedAnnotation, opacity: val }, true);
              } else {
                onChangeDefaultHighlightOpacity(val);
              }
            }}
            className="w-full accent-brand"
          />
        </label>
      )}

      {/* Signature / Image properties */}
      {(selectedAnnotation?.type === 'signature' ||
        selectedAnnotation?.type === 'image') && (
        <div className="space-y-3">
          {assets[selectedAnnotation.assetId] && (
            <div className="border border-zinc-200 rounded-xl bg-white p-3 flex items-center justify-center h-24">
              <img
                src={assets[selectedAnnotation.assetId].dataUrl}
                alt={assets[selectedAnnotation.assetId].name}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
          <button
            type="button"
            onClick={() => onReplaceSelectedImage(selectedAnnotation.type)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:border-brand hover:text-brand whitespace-nowrap shrink-0"
          >
            {selectedAnnotation.type === 'signature' ? (
              <>
                <PenTool className="size-3.5" /> Replace Signature
              </>
            ) : (
              <>
                <ImagePlus className="size-3.5" /> Replace Image
              </>
            )}
          </button>
        </div>
      )}

      {/* Empty selection guidance */}
      {!selectedAnnotation && activeTool === 'select' && (
        <p className="text-xs text-zinc-500 leading-relaxed">
          Click any annotation, text overlay, signature, or image on the page to
          reposition, resize, or customize its properties. Pick a tool from the top
          toolbar to add new elements.
        </p>
      )}

      {/* Page Numbers Section */}
      <div className="border-t border-zinc-200 pt-4 space-y-3">
        <label className="flex items-center justify-between gap-2 cursor-pointer">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            Page Numbers
          </span>
          <input
            type="checkbox"
            checked={pageNumbers.enabled}
            onChange={(e) =>
              onChangePageNumbers({ ...pageNumbers, enabled: e.target.checked })
            }
            className="size-4 accent-brand rounded"
          />
        </label>

        {pageNumbers.enabled && (
          <div className="space-y-2.5">
            <label className="block">
              <span className="block text-xs font-medium text-zinc-600 mb-1">
                Start at number
              </span>
              <input
                type="number"
                min={1}
                value={pageNumbers.startNumber}
                onChange={(e) =>
                  onChangePageNumbers({
                    ...pageNumbers,
                    startNumber: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-zinc-600 mb-1">
                Footer position
              </span>
              <select
                value={pageNumbers.position}
                onChange={(e) =>
                  onChangePageNumbers({
                    ...pageNumbers,
                    position: e.target.value as PageNumberPosition,
                  })
                }
                className="w-full h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm"
              >
                <option value="bottom-center">Bottom center</option>
                <option value="bottom-right">Bottom right</option>
                <option value="bottom-left">Bottom left</option>
              </select>
            </label>
          </div>
        )}
      </div>
    </aside>
  );
}
