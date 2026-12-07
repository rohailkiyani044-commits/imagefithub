import { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Trash2, Type, Upload, X } from 'lucide-react';
import type { EditorAsset } from '../../utils/pdfEditorTypes';

interface SignatureModalProps {
  open: boolean;
  savedSignatures: EditorAsset[];
  onClose: () => void;
  onSelectSignature: (asset: EditorAsset) => void;
  onCreateSignature: (asset: EditorAsset) => void;
  onDeleteSavedSignature: (assetId: string) => void;
}

const PEN_COLORS = [
  { label: 'Black', value: '#111827' },
  { label: 'Navy Blue', value: '#1d4ed8' },
  { label: 'Dark Red', value: '#b91c1c' },
];

const TYPED_STYLES = [
  {
    id: 'cursive',
    label: 'Flowing Script',
    fontSpec: 'italic 64px "Brush Script MT", "Segoe Script", "Apple Chancery", Georgia, serif',
    previewFont: '"Brush Script MT", "Segoe Script", Georgia, serif',
  },
  {
    id: 'classic',
    label: 'Classic Italic',
    fontSpec: 'italic 58px Georgia, "Times New Roman", serif',
    previewFont: 'Georgia, "Times New Roman", serif',
  },
  {
    id: 'clean',
    label: 'Modern Sans',
    fontSpec: '600 52px system-ui, -apple-system, Arial, sans-serif',
    previewFont: 'system-ui, -apple-system, Arial, sans-serif',
  },
] as const;

function trimSignatureCanvas(source: HTMLCanvasElement): {
  dataUrl: string;
  width: number;
  height: number;
} | null {
  const ctx = source.getContext('2d');
  if (!ctx) return null;
  const { width, height } = source;
  const imgData = ctx.getImageData(0, 0, width, height).data;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = imgData[(y * width + x) * 4 + 3];
      if (alpha > 8) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return null;
  }

  const pad = 10;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);

  const trimmed = document.createElement('canvas');
  trimmed.width = sw;
  trimmed.height = sh;
  const tCtx = trimmed.getContext('2d');
  if (!tCtx) return null;
  tCtx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  const dataUrl = trimmed.toDataURL('image/png');
  trimmed.width = 0;
  trimmed.height = 0;
  return { dataUrl, width: sw, height: sh };
}

export function SignatureModal({
  open,
  savedSignatures,
  onClose,
  onSelectSignature,
  onCreateSignature,
  onDeleteSavedSignature,
}: SignatureModalProps) {
  const [tab, setTab] = useState<'draw' | 'type' | 'upload'>('draw');
  const [penColor, setPenColor] = useState('#111827');
  const [penSize, setPenSize] = useState(3.5);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [typedStyleId, setTypedStyleId] = useState<(typeof TYPED_STYLES)[number]['id']>('cursive');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setUploadError(null);
    setHasStrokes(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [open]);

  if (!open) return null;

  function getCanvasCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasCoords(e);
    lastPtRef.current = pt;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.fillStyle = penColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, penSize / 2, 0, Math.PI * 2);
      ctx.fill();
      setHasStrokes(true);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    const prev = lastPtRef.current;
    if (!ctx || !prev) return;
    const pt = getCanvasCoords(e);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
    setHasStrokes(true);
  }

  function handlePointerUp() {
    drawingRef.current = false;
    lastPtRef.current = null;
  }

  function handleClear() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
  }

  function handleSaveDrawn() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const trimmed = trimSignatureCanvas(canvas);
    if (!trimmed) {
      setUploadError('Please draw your signature before saving.');
      return;
    }
    const asset: EditorAsset = {
      id: `sig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'signature',
      name: `Signature ${savedSignatures.length + 1}`,
      dataUrl: trimmed.dataUrl,
      mimeType: 'image/png',
      naturalWidth: trimmed.width,
      naturalHeight: trimmed.height,
    };
    onCreateSignature(asset);
  }

  function handleSaveTyped() {
    const clean = typedText.trim();
    if (!clean) {
      setUploadError('Please type your name or initials before placing your signature.');
      return;
    }
    const style = TYPED_STYLES.find((s) => s.id === typedStyleId) ?? TYPED_STYLES[0];
    const offscreen = document.createElement('canvas');
    offscreen.width = 960;
    offscreen.height = 240;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, offscreen.width, offscreen.height);
    ctx.font = style.fontSpec;
    ctx.fillStyle = penColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(clean, 24, 120, offscreen.width - 48);

    const trimmed = trimSignatureCanvas(offscreen);
    offscreen.width = 0;
    offscreen.height = 0;

    if (!trimmed) {
      setUploadError('Could not render typed signature. Please try different text.');
      return;
    }

    const asset: EditorAsset = {
      id: `sig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'signature',
      name: `Typed: ${clean.slice(0, 24)}`,
      dataUrl: trimmed.dataUrl,
      mimeType: 'image/png',
      naturalWidth: trimmed.width,
      naturalHeight: trimmed.height,
    };
    onCreateSignature(asset);
  }

  async function handleUploadFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a valid PNG, JPG, or WEBP signature image.');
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
        img.onload = () => resolve({ w: img.naturalWidth || 300, h: img.naturalHeight || 120 });
        img.onerror = () => reject(new Error('The selected image could not be decoded.'));
        img.src = dataUrl;
      });

      const asset: EditorAsset = {
        id: `sig-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'signature',
        name: file.name || 'Uploaded Signature',
        dataUrl,
        mimeType: file.type,
        naturalWidth: dims.w,
        naturalHeight: dims.h,
      };
      onCreateSignature(asset);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload signature.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signature-modal-title"
    >
      <div className="bg-white border border-zinc-200 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
          <h2 id="signature-modal-title" className="text-base font-bold text-zinc-900">
            Add Signature
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close signature dialog"
            className="size-9 rounded-lg grid place-items-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {savedSignatures.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-zinc-500 mb-2">
                Saved signatures in this session
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {savedSignatures.map((sig) => (
                  <div
                    key={sig.id}
                    className="group relative border border-zinc-200 rounded-xl p-2 bg-zinc-50/70 hover:border-brand transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSignature(sig)}
                      className="w-full h-14 flex items-center justify-center overflow-hidden"
                      title={`Place ${sig.name} on page`}
                    >
                      <img
                        src={sig.dataUrl}
                        alt={sig.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedSignature(sig.id)}
                      aria-label={`Delete ${sig.name}`}
                      title="Remove saved signature"
                      className="absolute top-1 right-1 size-6 rounded-md bg-white/90 border border-zinc-200 text-zinc-500 hover:text-red-600 grid place-items-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setTab('draw');
                setUploadError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                tab === 'draw'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <PenTool className="size-3.5" /> Draw
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('type');
                setUploadError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                tab === 'type'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Type className="size-3.5" /> Type
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('upload');
                setUploadError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                tab === 'upload'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Upload className="size-3.5" /> Upload
            </button>
          </div>

          {tab === 'draw' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-600">Ink:</span>
                  {PEN_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setPenColor(c.value)}
                      aria-label={c.label}
                      title={c.label}
                      className={`size-6 rounded-full border-2 transition-transform ${
                        penColor === c.value
                          ? 'border-brand scale-110'
                          : 'border-zinc-200'
                      }`}
                      style={{ backgroundColor: c.value }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-600">Stroke:</span>
                  {[2, 3.5, 5].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPenSize(sz)}
                      className={`px-2 py-1 text-xs rounded border whitespace-nowrap shrink-0 ${
                        penSize === sz
                          ? 'border-brand bg-brand/10 text-brand font-semibold'
                          : 'border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {sz === 2 ? 'Fine' : sz === 3.5 ? 'Medium' : 'Bold'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative border-2 border-dashed border-zinc-300 rounded-xl bg-zinc-50/40 overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={240}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-44 touch-none cursor-crosshair block"
                />
                {!hasStrokes && (
                  <p className="pointer-events-none absolute inset-0 grid place-items-center text-xs text-zinc-400">
                    Draw your signature here with mouse, stylus, or touch
                  </p>
                )}
              </div>

              {uploadError && (
                <p className="text-xs font-medium text-red-600">{uploadError}</p>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900 px-3 py-2 rounded-lg border border-zinc-200 whitespace-nowrap shrink-0"
                >
                  <Eraser className="size-3.5" /> Clear Pad
                </button>
                <button
                  type="button"
                  onClick={handleSaveDrawn}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-brand hover:bg-brand-dark px-5 py-2.5 rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  Save & Place Signature
                </button>
              </div>
            </div>
          )}

          {tab === 'type' && (
            <div className="space-y-3.5">
              <label className="block">
                <span className="block text-xs font-semibold text-zinc-700 mb-1">
                  Type full name or initials
                </span>
                <input
                  type="text"
                  value={typedText}
                  onChange={(e) => {
                    setTypedText(e.target.value);
                    setUploadError(null);
                  }}
                  placeholder="e.g. Alex Morgan"
                  maxLength={48}
                  className="w-full h-11 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 focus:outline-none focus:border-brand"
                />
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-zinc-600">Ink:</span>
                {PEN_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setPenColor(c.value)}
                    aria-label={c.label}
                    title={c.label}
                    className={`size-6 rounded-full border-2 transition-transform ${
                      penColor === c.value
                        ? 'border-brand scale-110'
                        : 'border-zinc-200'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-zinc-700">
                  Signature style
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {TYPED_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setTypedStyleId(st.id)}
                      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-colors ${
                        typedStyleId === st.id
                          ? 'border-brand bg-rose-50/40'
                          : 'border-zinc-200 bg-white hover:border-zinc-300'
                      }`}
                    >
                      <span
                        className={`text-2xl leading-none truncate ${
                          st.id === 'clean' ? 'font-semibold' : 'italic'
                        }`}
                        style={{
                          fontFamily: st.previewFont,
                          color: penColor,
                        }}
                      >
                        {typedText.trim() || 'Alex Morgan'}
                      </span>
                      <span className="text-[11px] font-medium text-zinc-500 shrink-0">
                        {st.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {uploadError && (
                <p className="text-xs font-medium text-red-600">{uploadError}</p>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleSaveTyped}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-brand hover:bg-brand-dark px-5 py-2.5 rounded-lg whitespace-nowrap shrink-0 transition-colors"
                >
                  Save & Place Signature
                </button>
              </div>
            </div>
          )}

          {tab === 'upload' && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  void handleUploadFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-zinc-300 hover:border-brand rounded-xl py-10 px-4 flex flex-col items-center gap-2 transition-colors"
              >
                <Upload className="size-7 text-brand" />
                <span className="text-sm font-semibold text-zinc-900">
                  Choose signature image (PNG, JPG, WEBP)
                </span>
                <span className="text-xs text-zinc-500">
                  Transparent PNG images look cleanest over document lines.
                </span>
              </button>
              {uploadError && (
                <p className="text-xs font-medium text-red-600">{uploadError}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
