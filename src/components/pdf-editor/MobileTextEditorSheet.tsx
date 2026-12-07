import { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Italic,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ExistingTextEditAnnotation,
  PdfAnnotation,
  PdfFontFamily,
  TextAnnotation,
} from '../../utils/pdfEditorTypes';
import {
  assessExistingTextFit,
  resolveExistingTextEditMethod,
} from '../../utils/pdfEditorTypes';

interface MobileTextEditorSheetProps {
  annotation: ExistingTextEditAnnotation | TextAnnotation | null;
  onSave: (updated: PdfAnnotation) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}

export function MobileTextEditorSheet({
  annotation,
  onSave,
  onCancel,
  onDelete,
}: MobileTextEditorSheetProps) {
  const [draft, setDraft] = useState<ExistingTextEditAnnotation | TextAnnotation | null>(
    null
  );

  useEffect(() => {
    setDraft(annotation ? { ...annotation } : null);
  }, [annotation]);

  if (!draft) return null;

  const isExisting = draft.type === 'existing-text';
  const existingMethod = isExisting ? resolveExistingTextEditMethod(draft) : null;
  const existingFit = isExisting ? assessExistingTextFit(draft) : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-[2px] flex items-start justify-center p-2.5 pt-3 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile text editor"
    >
      <div className="bg-white border border-zinc-200 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-zinc-900">
              {isExisting ? 'Edit Existing PDF Text' : 'Edit Added Text'}
            </h2>
            {isExisting && (
              <p className="text-[11px] text-zinc-500 truncate">
                {draft.rawFontName} · {draft.origFontSize ?? draft.fontSize}pt ·{' '}
                {existingMethod === 'stream'
                  ? 'Native stream edit'
                  : 'Visual replacement'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel text edit"
            className="size-11 rounded-xl grid place-items-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 shrink-0"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-4 space-y-3 overflow-y-auto flex-1">
          {isExisting && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-xl">
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    styleMode: 'preserve',
                    fontFamily: draft.origFontFamily ?? draft.fontFamily,
                    fontSize: draft.origFontSize ?? draft.fontSize,
                    bold: draft.origBold ?? draft.bold,
                    italic: draft.origItalic ?? draft.italic,
                    color: draft.origColor ?? draft.color,
                    align: draft.origAlign ?? draft.align,
                  })
                }
                className={`min-h-[40px] px-2 text-xs font-semibold rounded-lg transition-colors ${
                  draft.styleMode === 'preserve'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600'
                }`}
              >
                Preserve Original
              </button>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, styleMode: 'customize' })}
                className={`min-h-[40px] px-2 text-xs font-semibold rounded-lg transition-colors ${
                  draft.styleMode === 'customize'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600'
                }`}
              >
                Customize Style
              </button>
            </div>
          )}

          <label className="block">
            <span className="block text-xs font-semibold text-zinc-700 mb-1">
              Text content
            </span>
            <textarea
              autoFocus
              rows={4}
              aria-label={
                isExisting ? 'Edit existing PDF text' : 'Edit added text box'
              }
              value={isExisting ? draft.newText : draft.text}
              onChange={(e) => {
                const val = e.target.value;
                setDraft(
                  isExisting
                    ? { ...draft, newText: val, deleted: false }
                    : { ...draft, text: val }
                );
              }}
              className="w-full rounded-xl border-2 border-zinc-300 focus:border-brand bg-white px-3 py-2.5 text-base text-zinc-900 leading-snug outline-none resize-y"
              placeholder="Enter text…"
            />
          </label>

          {isExisting && existingFit && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between text-zinc-600 tabular-nums">
                <span>Width: ~{Math.round(existingFit.measuredWidthPts)}pt</span>
                <span>Available: {Math.round(existingFit.availableWidthPts)}pt</span>
              </div>
              {existingFit.overflowsAvailableLine && draft.fitMode !== 'fit-box' && (
                <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 leading-snug">
                  Text exceeds available line space. Keeps single line without wrapping onto next line. Use Fit to Width or shorten text.
                </p>
              )}
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    fitMode: draft.fitMode === 'fit-box' ? 'preserve-size' : 'fit-box',
                  })
                }
                className={`w-full min-h-[42px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  draft.fitMode === 'fit-box'
                    ? 'border-brand bg-rose-50 text-brand'
                    : 'border-zinc-200 bg-white text-zinc-700'
                }`}
              >
                {draft.fitMode === 'fit-box'
                  ? `Fitted (${existingFit.recommendedFitFontSize}pt) — Restore Original Size`
                  : 'Fit to Available Width'}
              </button>
            </div>
          )}

          {(!isExisting || draft.styleMode === 'customize') && (
            <div className="space-y-3 pt-1 border-t border-zinc-100">
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="block text-[11px] font-semibold text-zinc-600 mb-1">
                    Font
                  </span>
                  <select
                    value={draft.fontFamily}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        fontFamily: e.target.value as PdfFontFamily,
                      })
                    }
                    className="w-full h-11 rounded-xl border border-zinc-200 bg-white px-2.5 text-sm"
                  >
                    <option value="helvetica">Helvetica</option>
                    <option value="times">Times Roman</option>
                    <option value="courier">Courier</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[11px] font-semibold text-zinc-600 mb-1">
                    Size ({draft.fontSize}pt)
                  </span>
                  <input
                    type="range"
                    min={7.5}
                    max={64}
                    step={0.5}
                    value={draft.fontSize}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        fontSize: Number(e.target.value) || 12,
                      })
                    }
                    className="w-full h-11 accent-brand"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, bold: !draft.bold })}
                    aria-label="Toggle bold"
                    className={`size-11 rounded-xl border grid place-items-center ${
                      draft.bold
                        ? 'border-brand bg-brand text-white'
                        : 'border-zinc-200 bg-white text-zinc-700'
                    }`}
                  >
                    <Bold className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, italic: !draft.italic })}
                    aria-label="Toggle italic"
                    className={`size-11 rounded-xl border grid place-items-center ${
                      draft.italic
                        ? 'border-brand bg-brand text-white'
                        : 'border-zinc-200 bg-white text-zinc-700'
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
                        onClick={() => setDraft({ ...draft, align })}
                        aria-label={`Align ${align}`}
                        className={`size-11 rounded-xl border grid place-items-center ${
                          draft.align === align
                            ? 'border-brand bg-brand text-white'
                            : 'border-zinc-200 bg-white text-zinc-700'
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
        </div>

        {/* Sticky Footer Save / Cancel / Delete */}
        <div className="px-4 py-3 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isExisting) {
                onSave({ ...draft, deleted: !draft.deleted });
              } else {
                onDelete(draft.id);
              }
            }}
            className="min-h-[44px] px-3 rounded-xl border border-red-200 bg-white text-red-600 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Trash2 className="size-4" />
            {isExisting ? (draft.deleted ? 'Restore' : 'Delete') : 'Remove'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-4 rounded-xl border border-zinc-300 bg-white text-zinc-700 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onSave(draft)}
              className="min-h-[44px] px-5 rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Check className="size-4" /> Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
