import { useEffect, useRef, useState } from 'react';
import type { ImageToolDef } from '../data/imageTools';
import {
  BG_MODEL_OPTIONS,
  isBgModelCached,
  type BgModelVariant,
} from '../utils/bgModelMeta';
import { UploadDropzone } from './UploadDropzone';

const SOCIAL_PRESETS: Record<string, { w: number; h: number; label: string }> = {
  'ig-square': { w: 1080, h: 1080, label: 'Instagram Square' },
  'ig-portrait': { w: 1080, h: 1350, label: 'Instagram Portrait' },
  'ig-story': { w: 1080, h: 1920, label: 'Instagram Story / Reel' },
  'tw-post': { w: 1600, h: 900, label: 'Twitter / X Post' },
  'fb-post': { w: 1200, h: 630, label: 'Facebook Post' },
  'li-post': { w: 1200, h: 627, label: 'LinkedIn Post' },
  'yt-thumb': { w: 1280, h: 720, label: 'YouTube Thumbnail' },
  'pin-pin': { w: 1000, h: 1500, label: 'Pinterest Pin' },
};

const PASSPORT_PRESETS: Record<string, { w: number; h: number; label: string }> = {
  us: { w: 600, h: 600, label: 'US Passport (2x2 in @ 300dpi)' },
  uk: { w: 413, h: 531, label: 'UK Passport (35x45mm)' },
  eu: { w: 413, h: 531, label: 'EU / Schengen (35x45mm)' },
  in: { w: 413, h: 531, label: 'India Passport (35x45mm)' },
  cn: { w: 390, h: 567, label: 'China Visa (33x48mm)' },
};

const FILTER_PRESETS: Record<string, { label: string; css: string }> = {
  sepia: { label: 'Sepia', css: 'sepia(0.85) contrast(1.05)' },
  vintage: {
    label: 'Vintage',
    css: 'sepia(0.4) saturate(0.8) contrast(1.15) brightness(1.05)',
  },
  cool: { label: 'Cool', css: 'hue-rotate(-15deg) saturate(1.2) brightness(1.05)' },
  warm: { label: 'Warm', css: 'hue-rotate(12deg) saturate(1.25) brightness(1.05)' },
  punch: { label: 'High contrast', css: 'contrast(1.45) saturate(1.3)' },
  fade: { label: 'Faded', css: 'contrast(0.85) saturate(0.7) brightness(1.12)' },
  invert: { label: 'Invert', css: 'invert(1)' },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function sharpenImageData(imageData: ImageData, amount: number) {
  const { data, width, height } = imageData;
  const src = new Uint8ClampedArray(data);
  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
  const strength = Math.max(0, Math.min(1, amount));

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        let k = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const idx = ((y + ky) * width + (x + kx)) * 4 + c;
            sum += src[idx] * kernel[k++];
          }
        }
        const outIdx = (y * width + x) * 4 + c;
        data[outIdx] = Math.max(0, Math.min(255, src[outIdx] * (1 - strength) + sum * strength));
      }
    }
  }
}

export function ImageToolWorkspace({ tool }: { tool: ImageToolDef }) {
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [sourceSize, setSourceSize] = useState<number | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState('');

  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [lockAspect, setLockAspect] = useState(true);
  const [resizeFormat, setResizeFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/jpeg');
  const [resizeQuality, setResizeQuality] = useState(85);
  const [quality, setQuality] = useState(80);
  const [convertFormat, setConvertFormat] = useState('image/png');
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(500);
  const [cropH, setCropH] = useState(500);
  const [upscaleFactor, setUpscaleFactor] = useState(2);
  const [watermarkText, setWatermarkText] = useState('© ImageFitHub');
  const [watermarkOpacity, setWatermarkOpacity] = useState(50);
  const [watermarkSize, setWatermarkSize] = useState(48);
  const [watermarkPos, setWatermarkPos] = useState('br');
  const [socialPreset, setSocialPreset] = useState('ig-square');
  const [passportCountry, setPassportCountry] = useState('us');
  const [thumbPreset, setThumbPreset] = useState('yt');
  const [avatarShape, setAvatarShape] = useState('circle');
  const [avatarBg, setAvatarBg] = useState('#ffffff');
  const [enhanceStrength, setEnhanceStrength] = useState(50);
  const [rotateAngle, setRotateAngle] = useState(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [filterPreset, setFilterPreset] = useState('sepia');
  const [grayscaleLevel, setGrayscaleLevel] = useState(100);
  const [blurRadius, setBlurRadius] = useState(8);
  const [pixelSize, setPixelSize] = useState(12);
  const [cornerRadius, setCornerRadius] = useState(48);
  const [borderWidth, setBorderWidth] = useState(24);
  const [borderColor, setBorderColor] = useState('#ffffff');
  const [memeTop, setMemeTop] = useState('TOP TEXT');
  const [memeBottom, setMemeBottom] = useState('BOTTOM TEXT');
  const [faviconSize, setFaviconSize] = useState(512);
  const [targetKb, setTargetKb] = useState(100);
  const [bgModel, setBgModel] = useState<BgModelVariant>('isnet_quint8');
  const [bgProgress, setBgProgress] = useState<number | null>(null);
  const [bgCached, setBgCached] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const previewImgRef = useRef<HTMLImageElement | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  function setManagedResultUrl(nextUrl: string | null) {
    if (resultUrlRef.current && resultUrlRef.current.startsWith('blob:')) {
      URL.revokeObjectURL(resultUrlRef.current);
    }
    resultUrlRef.current = nextUrl;
    setResultUrl(nextUrl);
  }

  useEffect(() => {
    setManagedResultUrl(null);
    setResultSize(null);
    setStatus('');
    setBgProgress(null);
    setErrorMessage(null);
  }, [tool.slug]);

  useEffect(() => {
    if (tool.slug === 'background-remove') {
      isBgModelCached(bgModel).then(setBgCached).catch(() => setBgCached(false));
    }
  }, [tool.slug, bgModel]);

  useEffect(() => {
    return () => {
      if (resultUrlRef.current && resultUrlRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(resultUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const pending = sessionStorage.getItem('ifh_pending_upload');
    if (pending) {
      try {
        const parsed = JSON.parse(pending) as { dataUrl: string };
        if (parsed.dataUrl) {
          applySourceDataUrl(parsed.dataUrl);
        }
        sessionStorage.removeItem('ifh_pending_upload');
      } catch {
        // Ignore invalid pending upload
      }
    }
  }, []);

  function applySourceDataUrl(dataUrl: string, byteSize?: number) {
    setManagedResultUrl(null);
    setResultSize(null);
    setStatus('');
    setBgProgress(null);
    setErrorMessage(null);
    const img = new Image();
    img.onload = () => {
      if (!img.width || !img.height) {
        setErrorMessage('This image has invalid dimensions and cannot be processed.');
        setSourceUrl(null);
        setSourceSize(null);
        setDims(null);
        return;
      }
      setSourceUrl(dataUrl);
      if (typeof byteSize === 'number') {
        setSourceSize(byteSize);
      } else {
        const commaIdx = dataUrl.indexOf(',');
        const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
        setSourceSize(b64 ? Math.round((b64.length * 3) / 4) : null);
      }
      setDims({ w: img.width, h: img.height });
      setWidth(img.width);
      setHeight(img.height);
      setCropW(Math.min(500, img.width));
      setCropH(Math.min(500, img.height));
      setCropX(0);
      setCropY(0);
    };
    img.onerror = () => {
      setErrorMessage('Could not decode this file as a valid image. Please upload a PNG, JPG, WEBP, or AVIF image.');
      setSourceUrl(null);
      setSourceSize(null);
      setDims(null);
    };
    img.src = dataUrl;
  }

  function handleFile(file: File) {
    setErrorMessage(null);
    if (!file.size) {
      setErrorMessage('The selected file is empty (0 bytes).');
      return;
    }
    if (file.type && !file.type.startsWith('image/')) {
      setErrorMessage('Unsupported file type. Please choose a PNG, JPG, WEBP, or AVIF image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applySourceDataUrl(reader.result, file.size);
      }
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read the selected image file.');
    };
    reader.readAsDataURL(file);
  }

  function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.save();
    ctx.globalAlpha = watermarkOpacity / 100;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.font = `bold ${watermarkSize}px Inter, system-ui, sans-serif`;

    const textW = ctx.measureText(watermarkText).width;
    const pad = Math.max(20, watermarkSize * 0.4);
    let x = pad;
    let y = pad + watermarkSize;

    if (watermarkPos === 'tr') {
      x = w - textW - pad;
    } else if (watermarkPos === 'bl') {
      y = h - pad;
    } else if (watermarkPos === 'br') {
      x = w - textW - pad;
      y = h - pad;
    } else if (watermarkPos === 'center') {
      x = (w - textW) / 2;
      y = (h + watermarkSize) / 2;
    }

    ctx.strokeText(watermarkText, x, y);
    ctx.fillText(watermarkText, x, y);
    ctx.restore();
  }

  function drawCover(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    targetW: number,
    targetH: number
  ) {
    const scale = Math.max(targetW / img.width, targetH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    ctx.drawImage(img, (targetW - drawW) / 2, (targetH - drawH) / 2, drawW, drawH);
  }

  async function runProcess() {
    if (!sourceUrl) return;
    setProcessing(true);
    setStatus('');
    setErrorMessage(null);
    setBgProgress(null);

    const canvas = document.createElement('canvas');
    try {
      const img = await loadImage(sourceUrl);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is unavailable.');

      let mime = convertFormat;
      let outQuality = quality / 100;

      switch (tool.slug) {
        case 'resize': {
          const targetW = Math.max(1, Math.round(width) || 1);
          const targetH = Math.max(1, Math.round(height) || 1);
          canvas.width = targetW;
          canvas.height = targetH;
          if (resizeFormat === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          mime = resizeFormat;
          outQuality =
            resizeFormat === 'image/png'
              ? 1
              : Math.max(0.01, Math.min(1, resizeQuality / 100));
          break;
        }

        case 'compress':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          mime = 'image/jpeg';
          outQuality = quality / 100;
          break;

        case 'convert':
          canvas.width = img.width;
          canvas.height = img.height;
          if (convertFormat === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          mime = convertFormat;
          break;

        case 'jpg-to-png':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          mime = 'image/png';
          break;

        case 'png-to-jpg':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          mime = 'image/jpeg';
          outQuality = 0.92;
          break;

        case 'webp-convert':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          mime = 'image/webp';
          outQuality = 0.9;
          break;

        case 'crop': {
          const cw = Math.max(1, cropW);
          const ch = Math.max(1, cropH);
          canvas.width = cw;
          canvas.height = ch;
          ctx.drawImage(img, cropX, cropY, cw, ch, 0, 0, cw, ch);
          mime = 'image/png';
          break;
        }

        case 'upscale': {
          canvas.width = img.width * upscaleFactor;
          canvas.height = img.height * upscaleFactor;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
          sharpenImageData(data, 0.35);
          ctx.putImageData(data, 0, 0);
          mime = 'image/png';
          break;
        }

        case 'enhance': {
          canvas.width = img.width;
          canvas.height = img.height;
          const strength = enhanceStrength / 100;
          ctx.filter = `contrast(${1 + strength * 0.25}) saturate(${1 + strength * 0.35}) brightness(${1 + strength * 0.05})`;
          ctx.drawImage(img, 0, 0);
          ctx.filter = 'none';
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
          sharpenImageData(data, 0.2 + strength * 0.4);
          ctx.putImageData(data, 0, 0);
          mime = 'image/png';
          break;
        }

        case 'watermark':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          drawWatermark(ctx, canvas.width, canvas.height);
          mime = 'image/png';
          break;

        case 'thumbnail': {
          const thumbSizes: Record<string, { w: number; h: number }> = {
            yt: { w: 1280, h: 720 },
            blog: { w: 1200, h: 630 },
            product: { w: 800, h: 800 },
          };
          const preset = thumbSizes[thumbPreset] ?? thumbSizes.yt;
          canvas.width = preset.w;
          canvas.height = preset.h;
          drawCover(ctx, img, preset.w, preset.h);
          mime = 'image/jpeg';
          outQuality = 0.92;
          break;
        }

        case 'social-resize': {
          const preset = SOCIAL_PRESETS[socialPreset] ?? SOCIAL_PRESETS['ig-square'];
          canvas.width = preset.w;
          canvas.height = preset.h;
          drawCover(ctx, img, preset.w, preset.h);
          mime = 'image/jpeg';
          outQuality = 0.92;
          break;
        }

        case 'passport-photo': {
          const preset = PASSPORT_PRESETS[passportCountry] ?? PASSPORT_PRESETS.us;
          canvas.width = preset.w;
          canvas.height = preset.h;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, preset.w, preset.h);
          drawCover(ctx, img, preset.w, preset.h);
          mime = 'image/jpeg';
          outQuality = 0.95;
          break;
        }

        case 'profile-picture':
          canvas.width = 512;
          canvas.height = 512;
          ctx.fillStyle = avatarBg;
          ctx.fillRect(0, 0, 512, 512);
          if (avatarShape === 'circle') {
            ctx.save();
            ctx.beginPath();
            ctx.arc(256, 256, 256, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            drawCover(ctx, img, 512, 512);
            ctx.restore();
          } else {
            drawCover(ctx, img, 512, 512);
          }
          mime = 'image/png';
          break;

        case 'rotate': {
          const rad = (rotateAngle * Math.PI) / 180;
          const swap = rotateAngle === 90 || rotateAngle === 270;
          canvas.width = swap ? img.height : img.width;
          canvas.height = swap ? img.width : img.height;
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate(rad);
          ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
          ctx.drawImage(img, -img.width / 2, -img.height / 2);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          mime = 'image/png';
          break;
        }

        case 'filters':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.filter = (FILTER_PRESETS[filterPreset] ?? FILTER_PRESETS.sepia).css;
          ctx.drawImage(img, 0, 0);
          ctx.filter = 'none';
          mime = 'image/jpeg';
          outQuality = 0.92;
          break;

        case 'grayscale':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.filter = `grayscale(${grayscaleLevel / 100})`;
          ctx.drawImage(img, 0, 0);
          ctx.filter = 'none';
          mime = 'image/jpeg';
          outQuality = 0.92;
          break;

        case 'blur':
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.filter = `blur(${blurRadius}px)`;
          ctx.drawImage(img, 0, 0);
          ctx.filter = 'none';
          mime = 'image/jpeg';
          outQuality = 0.92;
          break;

        case 'pixelate': {
          const block = Math.max(2, pixelSize);
          const smallW = Math.max(1, Math.round(img.width / block));
          const smallH = Math.max(1, Math.round(img.height / block));
          const small = document.createElement('canvas');
          small.width = smallW;
          small.height = smallH;
          small.getContext('2d')?.drawImage(img, 0, 0, smallW, smallH);
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(small, 0, 0, smallW, smallH, 0, 0, canvas.width, canvas.height);
          mime = 'image/png';
          break;
        }

        case 'round-corners': {
          canvas.width = img.width;
          canvas.height = img.height;
          const r = Math.min(cornerRadius, Math.min(img.width, img.height) / 2);
          ctx.beginPath();
          ctx.moveTo(r, 0);
          ctx.lineTo(canvas.width - r, 0);
          ctx.quadraticCurveTo(canvas.width, 0, canvas.width, r);
          ctx.lineTo(canvas.width, canvas.height - r);
          ctx.quadraticCurveTo(canvas.width, canvas.height, canvas.width - r, canvas.height);
          ctx.lineTo(r, canvas.height);
          ctx.quadraticCurveTo(0, canvas.height, 0, canvas.height - r);
          ctx.lineTo(0, r);
          ctx.quadraticCurveTo(0, 0, r, 0);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(img, 0, 0);
          mime = 'image/png';
          break;
        }

        case 'border': {
          const b = Math.max(0, borderWidth);
          canvas.width = img.width + b * 2;
          canvas.height = img.height + b * 2;
          ctx.fillStyle = borderColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, b, b);
          mime = 'image/png';
          break;
        }

        case 'meme': {
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          const fontPx = Math.round(canvas.height * 0.11);
          ctx.font = `bold ${fontPx}px Impact, Haettenschweiler, "Arial Black", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = Math.max(2, fontPx * 0.08);
          ctx.lineJoin = 'round';
          const drawCaption = (text: string, y: number) => {
            const upper = text.toUpperCase();
            if (!upper) return;
            ctx.strokeText(upper, canvas.width / 2, y, canvas.width * 0.94);
            ctx.fillText(upper, canvas.width / 2, y, canvas.width * 0.94);
          };
          drawCaption(memeTop, fontPx * 1.1);
          drawCaption(memeBottom, canvas.height - fontPx * 0.35);
          mime = 'image/jpeg';
          outQuality = 0.92;
          break;
        }

        case 'favicon':
          canvas.width = faviconSize;
          canvas.height = faviconSize;
          drawCover(ctx, img, faviconSize, faviconSize);
          mime = 'image/png';
          break;

        case 'target-size': {
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          const targetBytes = Math.max(5, targetKb) * 1024;
          let q = 0.92;
          let blob: Blob | null = null;

          for (let i = 0; i < 10; i++) {
            const attempt = await new Promise<Blob | null>((res) =>
              canvas.toBlob((b) => res(b), 'image/jpeg', q)
            );
            blob = attempt;
            if (!attempt || attempt.size <= targetBytes) break;
            q -= 0.09;
            if (q < 0.08) break;
          }

          if (blob && blob.size > targetBytes) {
            let scale = 0.85;
            while (blob && blob.size > targetBytes && scale > 0.15) {
              const scaled = document.createElement('canvas');
              scaled.width = Math.max(1, Math.round(img.width * scale));
              scaled.height = Math.max(1, Math.round(img.height * scale));
              const sctx = scaled.getContext('2d');
              if (sctx) {
                sctx.fillStyle = '#ffffff';
                sctx.fillRect(0, 0, scaled.width, scaled.height);
                sctx.drawImage(img, 0, 0, scaled.width, scaled.height);
                blob = await new Promise<Blob | null>((res) =>
                  scaled.toBlob((b) => res(b), 'image/jpeg', 0.8)
                );
              }
              scale -= 0.15;
            }
          }

          if (blob) {
            setManagedResultUrl(URL.createObjectURL(blob));
            setResultSize(blob.size);
            setStatus(
              blob.size <= targetBytes
                ? ''
                : 'Could not reach target size — this is the smallest usable result.'
            );
          }
          return;
        }

        case 'background-remove': {
          const selectedMeta = BG_MODEL_OPTIONS[bgModel];
          setBgProgress(5);
          setStatus(
            bgCached
              ? 'Loading cached AI model…'
              : `Downloading ${selectedMeta.modelSizeLabel} & WASM runtime (first use)…`
          );
          const { runBackgroundRemoval } = await import('../utils/backgroundRemove');
          const inputBlob = await (await fetch(sourceUrl)).blob();
          const resultBlob = await runBackgroundRemoval(inputBlob, {
            model: bgModel,
            onProgress: ({ stage, percent }) => {
              setStatus(stage);
              setBgProgress(percent);
            },
          });
          setManagedResultUrl(URL.createObjectURL(resultBlob));
          setResultSize(resultBlob.size);
          setStatus('');
          setBgProgress(null);
          isBgModelCached(bgModel).then(setBgCached).catch(() => {});
          return;
        }

        default:
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
      }

      const outBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), mime, outQuality)
      );
      if (!outBlob) {
        throw new Error(
          `Your browser could not encode ${mime.replace('image/', '').toUpperCase()} at these dimensions. Try PNG, JPG, or smaller dimensions.`
        );
      }
      setManagedResultUrl(URL.createObjectURL(outBlob));
      setResultSize(outBlob.size);
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : 'Processing failed';
      setErrorMessage(msg);
      setStatus('');
    } finally {
      // Release canvas backing bitmap immediately to keep mobile memory low
      canvas.width = 0;
      canvas.height = 0;
      setProcessing(false);
    }
  }

  function mimeToExt(mime: string) {
    if (mime === 'image/png') return 'png';
    if (mime === 'image/jpeg') return 'jpg';
    return 'webp';
  }

  const downloadExt =
    tool.slug === 'resize'
      ? mimeToExt(resizeFormat)
      : tool.slug === 'jpg-to-png'
        ? 'png'
        : tool.slug === 'png-to-jpg'
          ? 'jpg'
          : tool.slug === 'webp-convert'
            ? 'webp'
            : tool.slug === 'compress'
              ? 'jpg'
              : tool.slug === 'convert'
                ? mimeToExt(convertFormat)
                : [
                      'filters',
                      'grayscale',
                      'blur',
                      'meme',
                      'target-size',
                      'thumbnail',
                      'social-resize',
                      'passport-photo',
                    ].includes(tool.slug)
                  ? 'jpg'
                  : 'png';

  const resizeSizeDeltaPct =
    sourceSize && resultSize !== null
      ? Math.round(((sourceSize - resultSize) / sourceSize) * 100)
      : null;

  return (
    <div className="max-w-4xl mx-auto">
      {!sourceUrl && (
        <UploadDropzone onFile={handleFile} label={`Drop image for ${tool.name}`} />
      )}

      {!sourceUrl && errorMessage && (
        <div
          role="alert"
          className="max-w-3xl mx-auto mt-4 p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-red-700 text-center"
        >
          {errorMessage}
        </div>
      )}

      {sourceUrl && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div className="panel-3d result-enter p-4 bg-white border border-zinc-100 rounded-3xl">
            <div className="flex items-center justify-between mb-3 gap-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                Original
              </p>
              <p className="text-[10px] font-mono text-zinc-500 tabular-nums">
                {dims ? `${dims.w} × ${dims.h} px` : ''}
                {dims && sourceSize !== null ? ' · ' : ''}
                {sourceSize !== null ? `${(sourceSize / 1024).toFixed(1)} KB` : ''}
              </p>
            </div>
            <img
              ref={previewImgRef}
              src={sourceUrl}
              alt="Original"
              className="w-full h-48 sm:h-64 object-contain bg-white rounded-xl border border-zinc-100"
            />
          </div>

          <div className="panel-3d result-enter p-4 bg-white border border-zinc-100 rounded-3xl">
            <div className="flex items-center justify-between mb-3 gap-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                Result
              </p>
              {resultSize !== null && (
                <p className="text-[10px] font-mono text-zinc-500 tabular-nums">
                  {tool.slug === 'resize' ? `${Math.max(1, Math.round(width) || 1)} × ${Math.max(1, Math.round(height) || 1)} px · ` : ''}
                  {(resultSize / 1024).toFixed(1)} KB
                  {resizeSizeDeltaPct !== null && resizeSizeDeltaPct > 0
                    ? ` (${resizeSizeDeltaPct}% smaller)`
                    : resizeSizeDeltaPct !== null && resizeSizeDeltaPct < 0
                      ? ` (${Math.abs(resizeSizeDeltaPct)}% larger)`
                      : ''}
                </p>
              )}
            </div>
            {resultUrl ? (
              <img
                src={resultUrl}
                alt="Result"
                className="result-enter w-full h-48 sm:h-64 object-contain rounded-xl border border-zinc-100"
                style={
                  tool.slug === 'background-remove' ||
                  tool.slug === 'round-corners' ||
                  (tool.slug === 'resize' && resizeFormat !== 'image/jpeg')
                    ? {
                        backgroundImage:
                          'linear-gradient(45deg, #eee 25%, transparent 25%), linear-gradient(-45deg, #eee 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eee 75%), linear-gradient(-45deg, transparent 75%, #eee 75%)',
                        backgroundSize: '16px 16px',
                        backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
                        backgroundColor: 'white',
                      }
                    : { backgroundColor: 'white' }
                }
              />
            ) : (
              <div className="w-full h-48 sm:h-64 bg-white rounded-xl border border-zinc-100 grid place-items-center">
                <p className="text-xs text-zinc-400 font-mono uppercase tracking-widest text-center px-4">
                  {status || 'Awaiting Process'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {sourceUrl && (
        <div className="panel-3d result-enter mt-6 p-4 sm:p-6 bg-white border border-zinc-100 rounded-3xl">
          {tool.slug === 'resize' && (
            <div className="space-y-4 mb-5">
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 block mb-2">
                    Width (px)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={width}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setWidth(val);
                      if (lockAspect && dims && dims.w > 0) {
                        setHeight(Math.max(1, Math.round((val / dims.w) * dims.h)));
                      }
                    }}
                    className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-base sm:text-sm font-mono tabular-nums focus:outline-none focus:border-brand"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 block mb-2">
                    Height (px)
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={height}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setHeight(val);
                      if (lockAspect && dims && dims.h > 0) {
                        setWidth(Math.max(1, Math.round((val / dims.h) * dims.w)));
                      }
                    }}
                    className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-base sm:text-sm font-mono tabular-nums focus:outline-none focus:border-brand"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-sm text-zinc-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lockAspect}
                    onChange={(e) => setLockAspect(e.target.checked)}
                    className="accent-brand size-4"
                  />
                  Maintain aspect ratio
                </label>

                {dims && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-zinc-500 mr-1">Presets:</span>
                    {[
                      { label: 'Original', w: dims.w, h: dims.h },
                      {
                        label: '50%',
                        w: Math.max(1, Math.round(dims.w * 0.5)),
                        h: Math.max(1, Math.round(dims.h * 0.5)),
                      },
                      { label: '1920×1080', w: 1920, h: 1080 },
                      { label: '1280×720', w: 1280, h: 720 },
                      { label: '1080×1080', w: 1080, h: 1080 },
                      { label: '800×600', w: 800, h: 600 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setWidth(preset.w);
                          if (
                            preset.label !== 'Original' &&
                            preset.label !== '50%' &&
                            preset.w !== preset.h
                          ) {
                            setLockAspect(false);
                          }
                          setHeight(preset.h);
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium border border-zinc-200 bg-zinc-50 hover:border-brand/50 hover:text-brand text-zinc-700 whitespace-nowrap shrink-0"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-100">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 block mb-2">
                    Output Format
                  </span>
                  <div className="flex gap-2 flex-wrap">
                    {(
                      [
                        ['image/jpeg', 'JPG'],
                        ['image/webp', 'WEBP'],
                        ['image/png', 'PNG'],
                      ] as const
                    ).map(([fmt, label]) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setResizeFormat(fmt)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                          resizeFormat === fmt
                            ? 'bg-brand text-white border-brand'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:border-brand/40'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-500 mt-2">
                    {resizeFormat === 'image/jpeg'
                      ? 'JPG does not support transparency; transparent backgrounds are filled with white.'
                      : 'PNG and WEBP preserve transparency where present in your original image.'}
                  </p>
                </div>

                <div>
                  <label className="block">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
                        Image Quality
                      </span>
                      <span className="text-xs font-mono font-semibold text-zinc-800 tabular-nums">
                        {resizeFormat === 'image/png' ? 'Lossless (PNG)' : `${resizeQuality}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={100}
                      value={resizeQuality}
                      disabled={resizeFormat === 'image/png'}
                      onChange={(e) => setResizeQuality(Number(e.target.value))}
                      className="w-full accent-brand h-6 disabled:opacity-40"
                    />
                  </label>
                  <p className="text-xs text-zinc-500 mt-1">
                    {resizeFormat === 'image/png'
                      ? 'PNG uses lossless compression; select JPG or WEBP to adjust quality (default 85%).'
                      : 'Default 85% balances crisp visual clarity with compact file size.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tool.slug === 'compress' && (
            <label className="block mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Quality: {quality}%
              </span>
              <input
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-brand h-6"
              />
            </label>
          )}

          {tool.slug === 'convert' && (
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Output Format
              </span>
              <div className="flex gap-2 flex-wrap">
                {[
                  ['image/png', 'PNG'],
                  ['image/jpeg', 'JPG'],
                  ['image/webp', 'WEBP'],
                ].map(([mime, label]) => (
                  <button
                    key={mime}
                    type="button"
                    onClick={() => setConvertFormat(mime)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                      convertFormat === mime
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-brand/40'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.slug === 'crop' && dims && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {(
                [
                  ['X', cropX, setCropX, dims.w],
                  ['Y', cropY, setCropY, dims.h],
                  ['Width', cropW, setCropW, dims.w],
                  ['Height', cropH, setCropH, dims.h],
                ] as const
              ).map(([label, value, setter, max]) => (
                <label key={label} className="block">
                  <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                    {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={max}
                    value={value}
                    onChange={(e) => setter(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-base sm:text-sm font-mono focus:outline-none focus:border-brand"
                  />
                </label>
              ))}
            </div>
          )}

          {tool.slug === 'upscale' && (
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Upscale Factor
              </span>
              <div className="flex gap-2">
                {[2, 3, 4].map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => setUpscaleFactor(factor)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border ${
                      upscaleFactor === factor
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-brand/40'
                    }`}
                  >
                    {factor}×
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.slug === 'enhance' && (
            <label className="block mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Enhancement strength: {enhanceStrength}%
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={enhanceStrength}
                onChange={(e) => setEnhanceStrength(Number(e.target.value))}
                className="w-full accent-brand h-6"
              />
            </label>
          )}

          {tool.slug === 'watermark' && (
            <div className="space-y-4 mb-4">
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Watermark text
                </span>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:border-brand"
                />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                    Opacity: {watermarkOpacity}%
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    className="w-full accent-brand h-6"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                    Size: {watermarkSize}px
                  </span>
                  <input
                    type="range"
                    min={16}
                    max={200}
                    value={watermarkSize}
                    onChange={(e) => setWatermarkSize(Number(e.target.value))}
                    className="w-full accent-brand h-6"
                  />
                </label>
              </div>
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Position
                </span>
                <div className="flex gap-2 flex-wrap">
                  {[
                    ['tl', 'Top Left'],
                    ['tr', 'Top Right'],
                    ['center', 'Center'],
                    ['bl', 'Bottom Left'],
                    ['br', 'Bottom Right'],
                  ].map(([pos, label]) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setWatermarkPos(pos)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        watermarkPos === pos
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tool.slug === 'thumbnail' && (
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Preset
              </span>
              <div className="flex gap-2 flex-wrap">
                {[
                  ['yt', 'YouTube 1280×720'],
                  ['blog', 'Blog 1200×630'],
                  ['product', 'Product 800×800'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setThumbPreset(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      thumbPreset === key
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-zinc-700 border-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.slug === 'social-resize' && (
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Platform
              </span>
              <div className="flex gap-2 flex-wrap">
                {Object.entries(SOCIAL_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSocialPreset(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      socialPreset === key
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-zinc-700 border-zinc-200'
                    }`}
                  >
                    {preset.label} · {preset.w}×{preset.h}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.slug === 'passport-photo' && (
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Country
              </span>
              <div className="flex gap-2 flex-wrap">
                {Object.entries(PASSPORT_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPassportCountry(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      passportCountry === key
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-zinc-700 border-zinc-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.slug === 'profile-picture' && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Shape
                </span>
                <div className="flex gap-2">
                  {['circle', 'square'].map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setAvatarShape(shape)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border ${
                        avatarShape === shape
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {shape === 'circle' ? 'Circle' : 'Square'}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Background
                </span>
                <input
                  type="color"
                  value={avatarBg}
                  onChange={(e) => setAvatarBg(e.target.value)}
                  className="w-full h-10 bg-white border border-zinc-200 rounded-lg cursor-pointer"
                />
              </label>
            </div>
          )}

          {tool.slug === 'rotate' && (
            <div className="mb-4 space-y-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Rotation
                </span>
                <div className="flex flex-wrap gap-2">
                  {[0, 90, 180, 270].map((angle) => (
                    <button
                      key={angle}
                      type="button"
                      onClick={() => setRotateAngle(angle)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border min-h-10 ${
                        rotateAngle === angle
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {angle}°
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border min-h-10 ${
                    flipH
                      ? 'bg-brand text-white border-brand'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  Flip horizontal
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border min-h-10 ${
                    flipV
                      ? 'bg-brand text-white border-brand'
                      : 'bg-white text-zinc-700 border-zinc-200'
                  }`}
                >
                  Flip vertical
                </button>
              </div>
            </div>
          )}

          {tool.slug === 'filters' && (
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Filter
              </span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(FILTER_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilterPreset(key)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border min-h-10 ${
                      filterPreset === key
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-zinc-700 border-zinc-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.slug === 'grayscale' && (
            <label className="block mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Intensity: {grayscaleLevel}%
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={grayscaleLevel}
                onChange={(e) => setGrayscaleLevel(Number(e.target.value))}
                className="w-full accent-brand h-6"
              />
            </label>
          )}

          {tool.slug === 'blur' && (
            <label className="block mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Blur radius: {blurRadius}px
              </span>
              <input
                type="range"
                min={1}
                max={50}
                value={blurRadius}
                onChange={(e) => setBlurRadius(Number(e.target.value))}
                className="w-full accent-brand h-6"
              />
            </label>
          )}

          {tool.slug === 'pixelate' && (
            <label className="block mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Block size: {pixelSize}px
              </span>
              <input
                type="range"
                min={2}
                max={60}
                value={pixelSize}
                onChange={(e) => setPixelSize(Number(e.target.value))}
                className="w-full accent-brand h-6"
              />
            </label>
          )}

          {tool.slug === 'round-corners' && (
            <label className="block mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Corner radius: {cornerRadius}px
              </span>
              <input
                type="range"
                min={4}
                max={400}
                value={cornerRadius}
                onChange={(e) => setCornerRadius(Number(e.target.value))}
                className="w-full accent-brand h-6"
              />
            </label>
          )}

          {tool.slug === 'border' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Border width: {borderWidth}px
                </span>
                <input
                  type="range"
                  min={0}
                  max={200}
                  value={borderWidth}
                  onChange={(e) => setBorderWidth(Number(e.target.value))}
                  className="w-full accent-brand h-6"
                />
              </label>
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Border color
                </span>
                <input
                  type="color"
                  value={borderColor}
                  onChange={(e) => setBorderColor(e.target.value)}
                  className="w-full h-11 bg-white border border-zinc-200 rounded-lg cursor-pointer"
                />
              </label>
            </div>
          )}

          {tool.slug === 'meme' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Top text
                </span>
                <input
                  type="text"
                  value={memeTop}
                  onChange={(e) => setMemeTop(e.target.value)}
                  className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-base sm:text-sm focus:outline-none focus:border-brand"
                />
              </label>
              <label className="block">
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  Bottom text
                </span>
                <input
                  type="text"
                  value={memeBottom}
                  onChange={(e) => setMemeBottom(e.target.value)}
                  className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-base sm:text-sm focus:outline-none focus:border-brand"
                />
              </label>
            </div>
          )}

          {tool.slug === 'favicon' && (
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Size
              </span>
              <div className="flex flex-wrap gap-2">
                {[16, 32, 64, 180, 512].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFaviconSize(size)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border min-h-10 ${
                      faviconSize === size
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-zinc-700 border-zinc-200'
                    }`}
                  >
                    {size}×{size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.slug === 'target-size' && (
            <label className="block mb-4">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                Target size (KB)
              </span>
              <input
                type="number"
                min={5}
                value={targetKb}
                onChange={(e) => setTargetKb(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-base sm:text-sm font-mono focus:outline-none focus:border-brand"
              />
            </label>
          )}

          {tool.slug === 'background-remove' && (
            <div className="mb-4 space-y-3">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                  AI Model Mode
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['isnet_quint8', 'isnet_fp16'] as const).map((variant) => {
                    const opt = BG_MODEL_OPTIONS[variant];
                    return (
                      <button
                        key={variant}
                        type="button"
                        disabled={processing}
                        onClick={() => setBgModel(variant)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border min-h-10 transition-colors disabled:opacity-50 ${
                          bgModel === variant
                            ? 'bg-brand text-white border-brand'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:border-brand/40'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs sm:text-sm text-zinc-500">
                {bgCached
                  ? 'Browser AI cache detected — ready for fast local processing with zero model re-download.'
                  : `${BG_MODEL_OPTIONS[bgModel].description} Cached locally in your browser after first run.`}
              </p>
              {processing && bgProgress !== null && (
                <div className="space-y-1.5" aria-live="polite">
                  <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand transition-all duration-300"
                      style={{ width: `${bgProgress}%` }}
                    />
                  </div>
                  <p className="text-xs font-mono text-zinc-500">{status}</p>
                </div>
              )}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-4 p-3.5 bg-red-50 border border-red-100 rounded-2xl text-xs sm:text-sm text-red-700 flex flex-wrap items-center justify-between gap-2"
            >
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={runProcess}
                disabled={processing}
                className="px-3 py-1.5 bg-white border border-red-200 rounded-full text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3">
            <button
              type="button"
              onClick={runProcess}
              disabled={processing}
              className="btn-3d px-6 py-3 min-h-12 bg-brand text-white text-sm font-semibold rounded-full hover:bg-brand-dark disabled:opacity-50"
            >
              {processing ? status || 'Processing…' : 'Process'}
            </button>
            {resultUrl && (
              <a
                href={resultUrl}
                download={`imagefithub-${tool.slug}.${downloadExt}`}
                className="px-6 py-3 min-h-12 grid place-items-center bg-zinc-900 text-white text-sm font-semibold rounded-full hover:bg-zinc-800 transition-all"
              >
                Download
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setSourceUrl(null);
                setSourceSize(null);
                setDims(null);
                setManagedResultUrl(null);
                setResultSize(null);
                setStatus('');
                setBgProgress(null);
                setErrorMessage(null);
              }}
              className="px-6 py-3 min-h-12 bg-white border border-zinc-200 text-zinc-700 text-sm font-semibold rounded-full hover:border-brand/40 transition-all"
            >
              Reset
            </button>
          </div>

          {status && !processing && (
            <p className="mt-3 text-xs text-zinc-500">{status}</p>
          )}
        </div>
      )}
    </div>
  );
}
