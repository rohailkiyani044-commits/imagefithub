import { useCallback, useRef, useState } from 'react';

interface UploadDropzoneProps {
  onFile: (file: File) => void;
  accept?: string;
  label?: string;
  hint?: string;
}

export function UploadDropzone({
  onFile,
  accept = 'image/*',
  label = 'Drop your images here',
  hint = 'Supports WEBP, PNG, JPG, and AVIF',
}: UploadDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (files && files.length > 0) {
        onFile(files[0]);
      }
    },
    [onFile]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`upload-motion panel-3d max-w-3xl mx-auto p-2 rounded-2xl border-2 border-dashed group cursor-pointer ${
        dragging
          ? 'bg-brand/5 border-brand/60'
          : 'bg-zinc-50 border-zinc-200 hover:border-brand/40'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="bg-white rounded-xl py-16 flex flex-col items-center justify-center border border-zinc-100 shadow-sm">
        <div className="upload-icon size-12 bg-zinc-50 rounded-lg border border-zinc-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          <div className="size-6 border-2 border-zinc-400 border-dashed rounded" />
        </div>
        <p className="text-zinc-900 font-semibold">{label}</p>
        <p className="text-zinc-400 text-sm mt-1">{hint}</p>
      </div>
    </div>
  );
}
