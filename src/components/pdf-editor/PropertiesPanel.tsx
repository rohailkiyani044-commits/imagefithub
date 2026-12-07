import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CopyPlus,
  ImagePlus,
  Italic,
  PenTool,
  RotateCcw,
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
import {
  assessExistingTextFit,
  resolveExistingTextEditMethod,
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
  detectedBlocksCount: number;
  isLikelyScannedPage: boolean;
  onChangeDefaultColor: (color: string) => void;
  onChangeDefaultStrokeWidth: (w: number) => void;
  onChangeDefaultFontSize: (size: number) => void;
  onChangeDefaultHighlightOpacity: (opacity: number) => void;
  onUpdateAnnotation: (updated: PdfAnnotation, commitHistory?: boolean) => void;
  onDeleteSelected: () => void;
  onDuplicateSelected: () => void;
  onReplaceSelectedImage: (kind: 'signature' | 'image') => void;
  onChangePageNumbers: (cfg: PageNumbersConfig) => void;
  variant?: 'sidebar' | 'drawer';
}

const COLOR_PRESETS = [
  '#111827',
  '#e5322d',
  '#2563eb',
  '#16a34a',
  '#facc15',
  '#9333ea',
];

function labelForSelected(ann: PdfAnnotation): string {
  if (ann.type === 'existing-text') return 'Existing PDF Text';
  if (ann.type === 'text') return 'Added Text Box';
  if (ann.type === 'note') return 'Sticky Note';
  if (ann.type === 'strikethrough') return 'Strikethrough';
  if (ann.type === 'draw' && ann.mode === 'marker') return 'Marker Stroke';
  return ann.type;
}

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
  detectedBlocksCount,
  isLikelyScannedPage,
  onChangeDefaultColor,
  onChangeDefaultStrokeWidth,
  onChangeDefaultFontSize,
  onChangeDefaultHighlightOpacity,
  onUpdateAnnotation,
  onDeleteSelected,
  onDuplicateSelected,
  onReplaceSelectedImage,
  onChangePageNumbers,
  variant = 'sidebar',
}: PropertiesPanelProps) {
  const showColorControls =
    selectedAnnotation
      ? selectedAnnotation.type !== 'image' &&
        selectedAnnotation.type !== 'signature' &&
        selectedAnnotation.type !== 'whiteout' &&
        !(
          selectedAnnotation.type === 'existing-text' &&
          selectedAnnotation.styleMode === 'preserve'
        )
      : activeTool !== 'select' &&
        activeTool !== 'edit-text' &&
        activeTool !== 'whiteout';

  const activeColor =
    selectedAnnotation && 'color' in selectedAnnotation
      ? selectedAnnotation.color
      : defaultColor;

  const existingMethod =
    selectedAnnotation?.type === 'existing-text'
      ? resolveExistingTextEditMethod(selectedAnnotation)
      : null;
  const existingFitInfo =
    selectedAnnotation?.type === 'existing-text'
      ? assessExistingTextFit(selectedAnnotation)
      : null;

  return (
    <aside
      aria-label="Properties and options"
      className={
        variant === 'drawer'
          ? 'w-full space-y-5'
          : 'hidden lg:block bg-zinc-50 border border-zinc-200 rounded-2xl p-4 lg:w-72 shrink-0 space-y-5'
      }
    >
      <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
            {selectedAnnotation ? labelForSelected(selectedAnnotation) : 'Tool Options'}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
            Page {currentPageNumber} of {totalPages}
          </p>
        </div>
        {selectedAnnotation && (
          <div className="flex items-center gap-1">
            {selectedAnnotation.type !== 'existing-text' && (
              <button
                type="button"
                onClick={onDuplicateSelected}
                title="Duplicate selected item"
                aria-label="Duplicate selected item"
                className="p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300"
              >
                <CopyPlus className="size-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onDeleteSelected}
              title={
                selectedAnnotation.type === 'existing-text'
                  ? 'Revert to original PDF text'
                  : 'Delete selected item'
              }
              aria-label={
                selectedAnnotation.type === 'existing-text'
                  ? 'Revert to original PDF text'
                  : 'Delete selected item'
              }
              className="p-2 rounded-lg border border-zinc-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-200"
            >
              {selectedAnnotation.type === 'existing-text' ? (
                <RotateCcw className="size-3.5" />
              ) : (
                <Trash2 className="size-3.5" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Existing PDF Text Replacement Properties */}
      {selectedAnnotation?.type === 'existing-text' && (
        <div className="space-y-3.5">
          {/* Edit Mode: Preserve Original Style vs Customize Style */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
              Editing Mode
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-200/70 rounded-lg">
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    {
                      ...selectedAnnotation,
                      styleMode: 'preserve',
                      fontFamily:
                        selectedAnnotation.origFontFamily ??
                        selectedAnnotation.fontFamily,
                      fontSize:
                        selectedAnnotation.origFontSize ??
                        selectedAnnotation.fontSize,
                      bold:
                        selectedAnnotation.origBold ?? selectedAnnotation.bold,
                      italic:
                        selectedAnnotation.origItalic ??
                        selectedAnnotation.italic,
                      color:
                        selectedAnnotation.origColor ?? selectedAnnotation.color,
                      align:
                        selectedAnnotation.origAlign ?? selectedAnnotation.align,
                    },
                    true
                  )
                }
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
                  selectedAnnotation.styleMode === 'preserve'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Preserve Original
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateAnnotation(
                    { ...selectedAnnotation, styleMode: 'customize' },
                    true
                  )
                }
                className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
                  selectedAnnotation.styleMode === 'customize'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Customize Style
              </button>
            </div>
          </div>

          {/* Detected Font & Method Disclosure */}
          <div
            className={`rounded-xl border px-3 py-2.5 text-[11px] leading-relaxed space-y-1 ${
              existingMethod === 'stream'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-sky-50 border-sky-200 text-sky-950'
            }`}
          >
            <span className="font-semibold block">
              {existingMethod === 'stream'
                ? 'Method: Native PDF content-stream edit'
                : 'Method: Visual background replacement'}
            </span>
            <p className="text-[10.5px] opacity-90 break-words">
              Source font: <strong>{selectedAnnotation.rawFontName}</strong> ·{' '}
              {selectedAnnotation.origFontSize ?? selectedAnnotation.fontSize}pt
              {selectedAnnotation.fontSubtype
                ? ` · ${selectedAnnotation.fontSubtype}`
                : ''}
            </p>
            {existingMethod === 'stream' ? (
              <span>
                Rewrites the PDF text operator directly while preserving original PDF font metrics and positioning.
              </span>
            ) : (
              <span>
                Covers original area and renders with closest PDF standard font:{' '}
                <strong>{selectedAnnotation.fontFamily}</strong>
                {selectedAnnotation.isEmbeddedOrSubsetFont
                  ? ' (embedded/subset glyph stream cannot be reused safely)'
                  : ''}
                .
              </span>
            )}
          </div>

          {existingMethod === 'visual' && selectedAnnotation.bgComplex && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-950 leading-relaxed">
              <strong>Complex background detected:</strong> Area contains an image, gradient, or pattern. Visual replacement uses a solid sampled fill.
            </div>
          )}

          {existingFitInfo?.missingSubsetGlyphs && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-950 leading-relaxed">
              <strong>Subset glyph notice:</strong> Typed characters are outside the embedded subset font; using closest fallback font ({selectedAnnotation.fontFamily}).
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateAnnotation(
                  {
                    ...selectedAnnotation,
                    deleted: !selectedAnnotation.deleted,
                  },
                  true
                )
              }
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                selectedAnnotation.deleted
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-red-200 bg-white text-red-600 hover:bg-red-50'
              }`}
            >
              {selectedAnnotation.deleted
                ? 'Restore Deleted Text'
                : 'Delete Existing Text'}
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              title="Discard edit and keep original PDF text untouched"
              className="py-2 px-3 rounded-xl text-xs font-semibold border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 whitespace-nowrap"
            >
              Revert
            </button>
          </div>

          {!selectedAnnotation.deleted && (
            <>
              <label className="block">
                <span className="block text-xs font-semibold text-zinc-700 mb-1">
                  Edited text
                </span>
                <textarea
                  rows={3}
                  value={selectedAnnotation.newText}
                  onChange={(e) =>
                    onUpdateAnnotation(
                      { ...selectedAnnotation, newText: e.target.value },
                      true
                    )
                  }
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-brand resize-y"
                  placeholder="Edit or replace text…"
                />
              </label>

              {/* Width Fit & Overflow Protection */}
              {existingFitInfo && (
                <div className="rounded-xl border border-zinc-200 bg-white p-2.5 space-y-2 text-[11px]">
                  <div className="flex items-center justify-between text-zinc-600 tabular-nums">
                    <span>Line width: ~{Math.round(existingFitInfo.measuredWidthPts)}pt</span>
                    <span>Available: {Math.round(existingFitInfo.availableWidthPts)}pt</span>
                  </div>

                  {existingFitInfo.overflowsAvailableLine &&
                    selectedAnnotation.fitMode !== 'fit-box' && (
                      <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5 leading-snug">
                        Replacement is wider than available line space. Text stays single-line (no next-line clipping). Fit to width, resize box, or shorten text.
                      </p>
                    )}

                  {selectedAnnotation.fitMode === 'fit-box' &&
                    existingFitInfo.cannotFitReadable && (
                      <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5 leading-snug">
                        Too long to shrink below readable minimum (7.5pt). Widen the box with resize handles or shorten text.
                      </p>
                    )}

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateAnnotation(
                          {
                            ...selectedAnnotation,
                            fitMode:
                              selectedAnnotation.fitMode === 'fit-box'
                                ? 'preserve-size'
                                : 'fit-box',
                          },
                          true
                        )
                      }
                      className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                        selectedAnnotation.fitMode === 'fit-box'
                          ? 'border-brand bg-rose-50 text-brand'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-brand hover:text-brand'
                      }`}
                    >
                      {selectedAnnotation.fitMode === 'fit-box'
                        ? `Fitted to box (${existingFitInfo.recommendedFitFontSize}pt) — Restore Size`
                        : 'Fit to Available Width'}
                    </button>
                  </div>
                </div>
              )}

              {selectedAnnotation.styleMode === 'customize' && (
                <>
                  <label className="block">
                    <span className="block text-xs font-semibold text-zinc-700 mb-1">
                      Replacement font family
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
                      <span className="text-xs font-semibold text-zinc-700">
                        Font size
                      </span>
                      <span className="text-xs font-mono text-zinc-600 tabular-nums">
                        {selectedAnnotation.fontSize}pt
                      </span>
                    </div>
                    <input
                      type="range"
                      min={7.5}
                      max={72}
                      step={0.5}
                      value={selectedAnnotation.fontSize}
                      onChange={(e) =>
                        onUpdateAnnotation(
                          {
                            ...selectedAnnotation,
                            fontSize: Number(e.target.value) || 12,
                          },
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
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* Added Text Overlay properties */}
      {selectedAnnotation?.type === 'text' && (
        <div className="space-y-3.5">
          <div className="rounded-xl bg-zinc-100 border border-zinc-200 px-3 py-2 text-[11px] text-zinc-700 leading-relaxed">
            <strong>Method:</strong> New text overlay placed above the PDF page.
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

      {/* Sticky Note Comment properties */}
      {selectedAnnotation?.type === 'note' && (
        <div className="space-y-3">
          <label className="block">
            <span className="block text-xs font-semibold text-zinc-700 mb-1">
              Sticky note comment
            </span>
            <textarea
              rows={4}
              value={selectedAnnotation.comment}
              onChange={(e) =>
                onUpdateAnnotation(
                  { ...selectedAnnotation, comment: e.target.value },
                  true
                )
              }
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:border-brand resize-y"
              placeholder="Write your review comment…"
            />
          </label>
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            Embedded both as a visible sticky-note marker and a standard PDF comment
            annotation readable in desktop PDF viewers.
          </p>
        </div>
      )}

      {/* Edit Existing Text mode guidance */}
      {!selectedAnnotation && activeTool === 'edit-text' && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2.5 text-xs text-sky-950 leading-relaxed space-y-1.5">
          <strong className="font-semibold block">Edit Existing Text</strong>
          {isLikelyScannedPage ? (
            <p>
              No selectable text layer was found on this page (likely a scanned PDF).
              Use <strong>Whiteout</strong> + <strong>Add Text</strong> instead.
            </p>
          ) : (
            <p>
              Click any highlighted text block on the page ({detectedBlocksCount}{' '}
              detected) to edit, replace, restyle, move, resize, or delete it.
            </p>
          )}
        </div>
      )}

      {/* Default Text Size when Add Text mode active without selection */}
      {!selectedAnnotation && activeTool === 'text' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-zinc-100 border border-zinc-200 px-3 py-2 text-[11px] text-zinc-700 leading-relaxed">
            Click anywhere on the page to place a new customizable text box.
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

      {/* Whiteout honest non-redaction disclosure */}
      {(selectedAnnotation?.type === 'whiteout' ||
        (!selectedAnnotation && activeTool === 'whiteout')) && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5 text-[11px] text-amber-950 leading-relaxed space-y-1">
          <strong className="font-semibold block">Visual cover only (Not redaction)</strong>
          <p>
            Whiteout draws a solid white cover box visually over the area. It does
            not permanently or cryptographically scrub underlying text objects.
          </p>
          <p>
            For confidential documents, use a dedicated PDF redaction tool that
            permanently purges underlying text.
          </p>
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

      {/* Stroke thickness for draw / marker / shape / line / arrow / underline / strikethrough */}
      {(selectedAnnotation?.type === 'draw' ||
        selectedAnnotation?.type === 'rect' ||
        selectedAnnotation?.type === 'ellipse' ||
        selectedAnnotation?.type === 'line' ||
        selectedAnnotation?.type === 'arrow' ||
        selectedAnnotation?.type === 'underline' ||
        selectedAnnotation?.type === 'strikethrough' ||
        (!selectedAnnotation &&
          (activeTool === 'draw' ||
            activeTool === 'marker' ||
            activeTool === 'rect' ||
            activeTool === 'ellipse' ||
            activeTool === 'line' ||
            activeTool === 'arrow' ||
            activeTool === 'underline' ||
            activeTool === 'strikethrough'))) && (
        <label className="block">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-zinc-700">
              Stroke thickness
            </span>
            <span className="text-xs font-mono text-zinc-600 tabular-nums">
              {selectedAnnotation && 'strokeWidth' in selectedAnnotation
                ? selectedAnnotation.strokeWidth
                : activeTool === 'marker'
                  ? Math.max(8, defaultStrokeWidth * 3)
                  : defaultStrokeWidth}
              pt
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={18}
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
          {detectedBlocksCount > 0
            ? `Double-click existing PDF text (${detectedBlocksCount} blocks on this page) to edit words inline, or click any annotation, signature, or image to move and resize.`
            : 'Click any annotation, text box, signature, or image on the page to reposition, resize, or customize its properties.'}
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
