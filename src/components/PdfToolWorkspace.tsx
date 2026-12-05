import { useEffect, useRef, useState } from 'react';
import { Download, LoaderCircle, Upload, X } from 'lucide-react';
import type { PdfToolDef } from '../data/pdfTools';

interface OutputFile {
  name: string;
  url: string;
  size: number;
}

const PAGE_SIZES: Record<string, [number, number]> = {
  fit: [0, 0],
  a4: [595.28, 841.89],
  letter: [612, 792],
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

async function getPdfJs() {
  const pdfjs = await import('pdfjs-dist');
  const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
  return pdfjs;
}

const INPUT_CLASS =
  'w-full h-11 rounded-xl border border-zinc-200 px-3 text-sm focus:outline-none focus:border-brand bg-white';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
        {label}
      </span>
      {children}
    </label>
  );
}

export function PdfToolWorkspace({ tool }: { tool: PdfToolDef }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<OutputFile[]>([]);
  const [extractedText, setExtractedText] = useState<string | null>(null);

  const [fromPage, setFromPage] = useState(1);
  const [toPage, setToPage] = useState(1);
  const [rotation, setRotation] = useState(90);
  const [scale, setScale] = useState(2);
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmFontSize, setWmFontSize] = useState(48);
  const [wmOpacity, setWmOpacity] = useState(0.2);
  const [pageSize, setPageSize] = useState('fit');
  const [margin, setMargin] = useState(0);
  const [startNum, setStartNum] = useState(1);
  const [numPosition, setNumPosition] = useState('bottom-center');
  const [progressText, setProgressText] = useState('');
  const outputsRef = useRef<OutputFile[]>([]);

  const acceptAttr = tool.accept === 'pdf' ? 'application/pdf' : 'image/*';

  function clearOutputs() {
    outputsRef.current.forEach((o) => URL.revokeObjectURL(o.url));
    outputsRef.current = [];
    setOutputs([]);
    setExtractedText(null);
    setError(null);
    setProgressText('');
  }

  useEffect(() => {
    setFiles([]);
    clearOutputs();
  }, [tool.slug]);

  useEffect(() => {
    return () => {
      outputsRef.current.forEach((o) => URL.revokeObjectURL(o.url));
    };
  }, []);

  function handleSelect(fileList: FileList | null) {
    if (!fileList?.length) return;
    clearOutputs();
    const chosen = tool.multiple ? Array.from(fileList) : [fileList[0]];
    if (chosen.some((f) => f.size === 0)) {
      setFiles([]);
      setError('One or more selected files are empty (0 bytes) and cannot be processed.');
      return;
    }
    const invalid = chosen.find((f) => {
      if (tool.accept === 'pdf') {
        const isPdfMime = f.type === 'application/pdf';
        const isPdfExt = f.name.toLowerCase().endsWith('.pdf');
        return !isPdfMime && !isPdfExt;
      }
      return Boolean(f.type && !f.type.startsWith('image/'));
    });
    if (invalid) {
      setFiles([]);
      setError(
        tool.accept === 'pdf'
          ? `Unsupported file "${invalid.name}". Please choose a valid PDF (.pdf) file.`
          : `Unsupported file "${invalid.name}". Please choose a PNG, JPG, or WEBP image.`
      );
      return;
    }
    setFiles(chosen);
  }

  async function runTool() {
    if (!files.length) return;
    setProcessing(true);
    clearOutputs();

    let generated: OutputFile[] = [];

    try {
      const { PDFDocument, degrees, rgb, StandardFonts } = await import('pdf-lib');

      const pushOutput = (
        data: Uint8Array | string,
        name: string,
        type: string
      ) => {
        const buffer =
          typeof data === 'string'
            ? data
            : new Uint8Array(data).slice().buffer;
        const blob = new Blob([buffer], { type });
        generated.push({
          name,
          url: URL.createObjectURL(blob),
          size: blob.size,
        });
      };

      if (tool.slug === 'merge-pdf') {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const doc = await PDFDocument.load(await f.arrayBuffer());
          const pages = await merged.copyPages(doc, doc.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        pushOutput(await merged.save(), 'merged.pdf', 'application/pdf');
      } else if (tool.slug === 'jpg-to-pdf') {
        const doc = await PDFDocument.create();
        for (const f of files) {
          const bytes = await f.arrayBuffer();
          let embedded;
          if (f.type === 'image/png') {
            embedded = await doc.embedPng(bytes);
          } else if (f.type === 'image/jpeg') {
            embedded = await doc.embedJpg(bytes);
          } else {
            const bitmap = await createImageBitmap(f);
            const canvas = document.createElement('canvas');
            canvas.width = bitmap.width;
            canvas.height = bitmap.height;
            canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
            bitmap.close();
            const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.92);
            canvas.width = 0;
            canvas.height = 0;
            embedded = await doc.embedJpg(jpgDataUrl);
          }

          const preset = PAGE_SIZES[pageSize] ?? PAGE_SIZES.fit;
          if (pageSize === 'fit') {
            const page = doc.addPage([
              embedded.width + margin * 2,
              embedded.height + margin * 2,
            ]);
            page.drawImage(embedded, {
              x: margin,
              y: margin,
              width: embedded.width,
              height: embedded.height,
            });
          } else {
            const [pw, ph] = preset;
            const page = doc.addPage([pw, ph]);
            const availW = pw - margin * 2;
            const availH = ph - margin * 2;
            const ratio = Math.min(availW / embedded.width, availH / embedded.height);
            const drawW = embedded.width * ratio;
            const drawH = embedded.height * ratio;
            page.drawImage(embedded, {
              x: (pw - drawW) / 2,
              y: (ph - drawH) / 2,
              width: drawW,
              height: drawH,
            });
          }
        }
        pushOutput(await doc.save(), 'images.pdf', 'application/pdf');
      } else {
        const buffer = await files[0].arrayBuffer();

        if (tool.slug === 'pdf-to-jpg' || tool.slug === 'extract-text') {
          const pdfjs = await getPdfJs();
          const pdfDoc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;

          if (tool.slug === 'extract-text') {
            let fullText = '';
            for (let p = 1; p <= pdfDoc.numPages; p++) {
              setProgressText(`Reading page ${p} of ${pdfDoc.numPages}…`);
              const page = await pdfDoc.getPage(p);
              const content = await page.getTextContent();
              const pageText = content.items
                .map((item) => ('str' in item ? item.str : ''))
                .join(' ');
              fullText += `--- Page ${p} ---\n${pageText}\n\n`;
            }
            setExtractedText(fullText.trim());
            pushOutput(fullText, 'extracted-text.txt', 'text/plain');
          } else {
            for (let p = 1; p <= pdfDoc.numPages; p++) {
              setProgressText(`Rendering page ${p} of ${pdfDoc.numPages}…`);
              const page = await pdfDoc.getPage(p);
              const viewport = page.getViewport({ scale });
              const canvas = document.createElement('canvas');
              canvas.width = viewport.width;
              canvas.height = viewport.height;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                await page.render({ canvas, canvasContext: ctx, viewport }).promise;
                const blob = await new Promise<Blob | null>((res) =>
                  canvas.toBlob((b) => res(b), 'image/jpeg', 0.92)
                );
                if (blob) {
                  generated.push({
                    name: `page-${p}.jpg`,
                    url: URL.createObjectURL(blob),
                    size: blob.size,
                  });
                }
              }
              canvas.width = 0;
              canvas.height = 0;
            }
          }
        } else {
          const doc = await PDFDocument.load(buffer);
          const total = doc.getPageCount();

          if (tool.slug === 'split-pdf') {
            const start = Math.max(1, Math.min(fromPage, total));
            const end = Math.max(start, Math.min(toPage, total));
            const outDoc = await PDFDocument.create();
            const indices = Array.from(
              { length: end - start + 1 },
              (_, idx) => start - 1 + idx
            );
            const copied = await outDoc.copyPages(doc, indices);
            copied.forEach((p) => outDoc.addPage(p));
            pushOutput(await outDoc.save(), `pages-${start}-${end}.pdf`, 'application/pdf');
          } else if (tool.slug === 'remove-pages') {
            const start = Math.max(1, Math.min(fromPage, total));
            const end = Math.max(start, Math.min(toPage, total));
            for (let idx = end - 1; idx >= start - 1; idx--) {
              doc.removePage(idx);
            }
            pushOutput(await doc.save(), 'pages-removed.pdf', 'application/pdf');
          } else if (tool.slug === 'rotate-pdf') {
            doc.getPages().forEach((page) => {
              page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
            });
            pushOutput(await doc.save(), 'rotated.pdf', 'application/pdf');
          } else if (tool.slug === 'watermark-pdf') {
            const font = await doc.embedFont(StandardFonts.HelveticaBold);
            const label = wmText || 'WATERMARK';
            doc.getPages().forEach((page) => {
              const { width: pw, height: ph } = page.getSize();
              page.drawText(label, {
                x: pw / 2 - (font.widthOfTextAtSize(label, wmFontSize) / 2) * 0.7,
                y: ph / 2,
                size: wmFontSize,
                font,
                color: rgb(0.85, 0.1, 0.15),
                opacity: wmOpacity,
                rotate: degrees(45),
              });
            });
            pushOutput(await doc.save(), 'watermarked.pdf', 'application/pdf');
          } else if (tool.slug === 'page-numbers') {
            const font = await doc.embedFont(StandardFonts.Helvetica);
            doc.getPages().forEach((page, idx) => {
              const { width: pw } = page.getSize();
              const label = String(startNum + idx);
              const textW = font.widthOfTextAtSize(label, 11);
              page.drawText(label, {
                x: numPosition === 'bottom-right' ? pw - 40 - textW : pw / 2 - textW / 2,
                y: 24,
                size: 11,
                font,
                color: rgb(0.25, 0.25, 0.25),
              });
            });
            pushOutput(await doc.save(), 'numbered.pdf', 'application/pdf');
          } else if (tool.slug === 'compress-pdf') {
            pushOutput(
              await doc.save({ useObjectStreams: true }),
              'compressed.pdf',
              'application/pdf'
            );
          }
        }
      }

      outputsRef.current = generated;
      setOutputs(generated);
    } catch (err) {
      generated.forEach((o) => URL.revokeObjectURL(o.url));
      generated = [];
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong processing your file.'
      );
    } finally {
      setProgressText('');
      setProcessing(false);
    }
  }

  const toInt = (val: string) => Number(val) || 0;

  return (
    <div className="panel-3d bg-white border border-zinc-200 rounded-3xl p-4 sm:p-8">
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        multiple={tool.multiple}
        className="hidden"
        onChange={(e) => {
          handleSelect(e.target.files);
          e.target.value = '';
        }}
      />

      {files.length > 0 ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {files.map((f) => (
              <span
                key={f.name + f.size}
                className="inline-flex items-center gap-2 bg-zinc-100 rounded-full pl-3 pr-2 py-1.5 text-xs font-medium max-w-full"
              >
                <span className="truncate max-w-[180px]">{f.name}</span>
                <span className="text-zinc-500">{formatBytes(f.size)}</span>
              </span>
            ))}
            <button
              type="button"
              onClick={() => {
                setFiles([]);
                clearOutputs();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-brand px-2 py-1.5"
            >
              <X className="size-3.5" /> Clear
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(tool.slug === 'split-pdf' || tool.slug === 'remove-pages') && (
              <>
                <Field label="From page">
                  <input
                    type="number"
                    min={1}
                    value={fromPage}
                    onChange={(e) => setFromPage(toInt(e.target.value))}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="To page">
                  <input
                    type="number"
                    min={1}
                    value={toPage}
                    onChange={(e) => setToPage(toInt(e.target.value))}
                    className={INPUT_CLASS}
                  />
                </Field>
              </>
            )}

            {tool.slug === 'rotate-pdf' && (
              <Field label="Rotation">
                <select
                  value={rotation}
                  onChange={(e) => setRotation(toInt(e.target.value))}
                  className={INPUT_CLASS}
                >
                  <option value={90}>90° clockwise</option>
                  <option value={180}>180°</option>
                  <option value={270}>270° clockwise</option>
                </select>
              </Field>
            )}

            {tool.slug === 'pdf-to-jpg' && (
              <Field label={`Quality scale: ${scale}x`}>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.5}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </Field>
            )}

            {tool.slug === 'watermark-pdf' && (
              <>
                <Field label="Watermark text">
                  <input
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label={`Font size: ${wmFontSize}px`}>
                  <input
                    type="range"
                    min={16}
                    max={120}
                    value={wmFontSize}
                    onChange={(e) => setWmFontSize(toInt(e.target.value))}
                    className="w-full accent-brand"
                  />
                </Field>
                <Field label={`Opacity: ${Math.round(wmOpacity * 100)}%`}>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={wmOpacity * 100}
                    onChange={(e) => setWmOpacity(toInt(e.target.value) / 100)}
                    className="w-full accent-brand"
                  />
                </Field>
              </>
            )}

            {tool.slug === 'jpg-to-pdf' && (
              <>
                <Field label="Page size">
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="fit">Fit to image</option>
                    <option value="a4">A4</option>
                    <option value="letter">US Letter</option>
                  </select>
                </Field>
                <Field label={`Margin: ${margin}pt`}>
                  <input
                    type="range"
                    min={0}
                    max={72}
                    value={margin}
                    onChange={(e) => setMargin(toInt(e.target.value))}
                    className="w-full accent-brand"
                  />
                </Field>
              </>
            )}

            {tool.slug === 'page-numbers' && (
              <>
                <Field label="Start at">
                  <input
                    type="number"
                    min={1}
                    value={startNum}
                    onChange={(e) => setStartNum(toInt(e.target.value))}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Position">
                  <select
                    value={numPosition}
                    onChange={(e) => setNumPosition(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="bottom-center">Bottom center</option>
                    <option value="bottom-right">Bottom right</option>
                  </select>
                </Field>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={runTool}
              disabled={processing}
              className="btn-3d inline-flex justify-center items-center gap-2 bg-brand text-white font-semibold rounded-full px-8 py-3.5 disabled:opacity-60"
            >
              {processing ? <LoaderCircle className="size-4 animate-spin" /> : null}
              {processing ? progressText || 'Processing…' : `Run ${tool.name}`}
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex justify-center items-center gap-2 border border-zinc-200 font-semibold rounded-full px-6 py-3.5 hover:border-brand"
            >
              Choose other file{tool.multiple ? 's' : ''}
            </button>
          </div>

          {error && (
            <p className="text-sm font-medium text-red-600 bg-red-50 rounded-xl px-4 py-3">
              {error}
            </p>
          )}

          {extractedText && (
            <pre className="max-h-64 overflow-auto text-xs bg-zinc-50 border border-zinc-200 rounded-2xl p-4 whitespace-pre-wrap">
              {extractedText}
            </pre>
          )}

          {outputs.length > 0 && (
            <div className="result-enter space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500">
                Result{outputs.length > 1 ? `s (${outputs.length})` : ''}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {outputs.map((out) => (
                  <a
                    key={out.name}
                    href={out.url}
                    download={out.name}
                    className="flex items-center justify-between gap-3 border border-zinc-200 rounded-2xl px-4 py-3 hover:border-brand"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold text-sm truncate">
                        {out.name}
                      </span>
                      <span className="block text-xs text-zinc-500">
                        {formatBytes(out.size)}
                      </span>
                    </span>
                    <Download className="size-4 text-brand shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full border-2 border-dashed border-zinc-300 hover:border-brand rounded-2xl py-14 sm:py-20 flex flex-col items-center gap-3 transition-colors"
          >
            <span className="icon-3d size-16 rounded-2xl bg-brand/10 text-brand grid place-items-center">
              <Upload className="size-8" />
            </span>
            <span className="text-lg font-bold">
              Select {tool.accept === 'pdf' ? 'PDF' : 'image'}
              {tool.multiple ? 's' : ''}
            </span>
            <span className="text-sm text-zinc-500">
              Files are processed in your browser without server uploads.
            </span>
          </button>
          {error && (
            <p
              role="alert"
              className="mt-4 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-center"
            >
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
