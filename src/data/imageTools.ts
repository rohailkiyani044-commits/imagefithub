export interface ToolFaq {
  q: string;
  a: string;
}

export interface SupportedFormats {
  input: string[];
  output: string[];
  note: string;
}

export interface ToolUseCase {
  title: string;
  detail: string;
}

export interface ToolTroubleshootingItem {
  problem: string;
  solution: string;
}

export interface ImageToolDef {
  slug: string;
  name: string;
  h1: string;
  tagline: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  category: 'Transform' | 'Optimize' | 'Convert' | 'AI' | 'Create';
  kind: 'canvas';
  color: string;
  bg: string;
  overview: string;
  howItWorks?: string;
  features: string[];
  supportedFormats: SupportedFormats;
  steps: string[];
  useCases?: ToolUseCase[];
  limitations?: string[];
  troubleshooting?: ToolTroubleshootingItem[];
  faq: ToolFaq[];
  relatedPdfSlugs?: string[];
}

export const IMAGE_TOOLS: ImageToolDef[] = [
  {
    slug: 'resize',
    name: 'Image Resizer',
    h1: 'Online Image Resizer — Resize Images by Pixels',
    tagline: 'Resize images to exact pixel dimensions.',
    description:
      'Change image width and height in pixels, export as JPG, WEBP, or PNG with adjustable quality, and compare before-and-after file sizes in your browser.',
    seoTitle: 'Free Online Image Resizer — Resize & Export PNG, JPG, WEBP | ImageFitHub',
    seoDescription:
      'Resize PNG, JPG, WEBP, and AVIF images to exact pixel dimensions in your browser. Choose PNG, JPG, or WEBP output, adjust quality from 1% to 100%, and compare file sizes.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-sky-600',
    bg: 'bg-sky-50',
    overview:
      'Large camera photos and full-screen screenshots slow down web pages and frequently exceed portal upload caps. ImageFitHub Image Resizer lets you change pixel width and height, lock proportions, choose JPG, WEBP, or PNG output, and dial in compression quality before downloading.',
    howItWorks:
      'Your selected file is read into your browser memory and rendered onto an offscreen HTML5 Canvas at your chosen width and height with high smoothing quality. When encoding is finished, ImageFitHub creates a temporary local download URL and compares original vs. output kilobytes. Your photo stays on your device and is not uploaded to a remote server; standard website analytics (described in our Privacy Policy) do not receive file data.',
    features: [
      'Exact width and height pixel controls, presets (Original, 50%, 1920×1080, 1280×720, 1080×1080, 800×600), and original dimension readout',
      'Maintain aspect ratio toggle to prevent accidental stretching or squishing',
      'Output format selector for JPG, WEBP, and PNG with 1%–100% Image Quality slider (default 85%)',
      'Side-by-side preview showing original dimensions/KB vs. output dimensions, KB size, and percentage change',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG / JPEG', 'WEBP', 'PNG'],
      note: 'PNG and WEBP preserve alpha transparency; JPG fills transparent areas with solid white (#ffffff).',
    },
    steps: [
      'Drop or choose an image file from your device.',
      'Enter custom Width and Height pixel values or select a one-click preset while keeping Maintain aspect ratio checked when needed.',
      'Pick JPG, WEBP, or PNG as Output Format and adjust the Image Quality slider (default 85% for JPG/WEBP; lossless for PNG).',
      'Click Process, inspect the new dimensions and KB size comparison, and click Download to save the file.',
    ],
    useCases: [
      {
        title: 'Shrinking 4000 px camera photos for faster blogs',
        detail: 'Scale a 4000 × 3000 px camera shot down to 1200 × 900 px and export as 85% WEBP or JPG to cut payload size significantly while keeping crisp article visuals.',
      },
      {
        title: 'Preparing consistent e-commerce product thumbnails',
        detail: 'Standardize product shots from mixed cameras to exact 1080 × 1080 px or 800 × 600 px grid dimensions before uploading to your store.',
      },
      {
        title: 'Converting transparent PNG assets while resizing',
        detail: 'Resize UI icons or product cutouts and export as WEBP or PNG to keep transparent backgrounds intact without jagged edges.',
      },
      {
        title: 'Formatting presentation & LMS uploads',
        detail: 'Reduce oversized 1920 × 1080 screenshots to 1280 × 720 px JPG so slide decks and homework portals stay lightweight.',
      },
    ],
    limitations: [
      'Maximum output dimensions depend on your browser canvas limits and device memory (very large outputs such as >8000 px on older phones may fail to encode).',
      'PNG uses lossless compression, so the quality slider is disabled when PNG is selected; outputting PNG photos often produces larger files than JPG or WEBP.',
      'Animated GIF or animated WEBP files are flattened to a single still frame when resized on canvas.',
      'No server queue or artificial file count cap exists, though batch-resizing dozens of giant RAW/BMP files simultaneously is not supported—process one image at a time.',
    ],
    troubleshooting: [
      {
        problem: 'Transparent logo turned white behind the edges after resizing',
        solution: 'JPG format does not support transparency, so ImageFitHub intentionally fills transparent pixels with solid white. Switch Output Format to PNG or WEBP to keep transparency.',
      },
      {
        problem: 'Resized file is larger than my original JPG',
        solution: 'If you exported a compressed JPG as lossless PNG, file size increases sharply. Switch Output Format back to JPG or WEBP at 75%–85% quality.',
      },
      {
        problem: 'Portrait or wide photo looks stretched',
        solution: 'Turn on Maintain aspect ratio before typing Width or Height, or click Original to reset proportions and use the 50% preset.',
      },
    ],
    faq: [
      {
        q: 'How do I resize an image without distorting its proportions?',
        a: 'Keep Maintain aspect ratio enabled before changing Width or Height so the other dimension automatically recalculates in exact proportion to your original image.',
      },
      {
        q: 'Which output format should I pick — JPG, WEBP, or PNG?',
        a: 'Pick WEBP for lightweight modern websites (supports transparency too), JPG for wide compatibility across email and older software, and PNG when you need lossless pixels for screenshots or sharp line graphics.',
      },
      {
        q: 'Why does resizing to PNG disable the quality slider?',
        a: 'PNG is a lossless format where canvas encoding does not discard image detail with a quality ratio. To adjust lossy compression from 1% to 100%, choose JPG or WEBP.',
      },
      {
        q: 'Are my photos uploaded to a server when resizing?',
        a: 'No. Decoding, resizing, and format encoding run locally in your browser via HTML5 Canvas, and temporary Blob download URLs are revoked automatically when you reset or leave the page.',
      },
    ],
    relatedPdfSlugs: ['jpg-to-pdf', 'pdf-to-jpg'],
  },
  {
    slug: 'compress',
    name: 'Image Compressor',
    h1: 'Free Online Image Compressor — Reduce Photo File Size',
    tagline: 'Shrink photo file sizes with quality control.',
    description:
      'Compress large photos to smaller JPG files in your browser using an adjustable 10%–100% quality slider with live KB comparison.',
    seoTitle: 'Free Online Image Compressor — Reduce Image Size in Browser | ImageFitHub',
    seoDescription:
      'Compress JPG, PNG, and WEBP photos into smaller JPEG files in your browser. Adjust compression quality from 10% to 100% and compare KB savings before downloading.',
    category: 'Optimize',
    kind: 'canvas',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    overview:
      'High-resolution photographs and uncompressed screenshots can weigh several megabytes each, slowing down web pages, exceeding email attachment limits, and failing portal uploads. ImageFitHub Image Compressor lets you tune JPEG compression quality from 10% to 100% while keeping your original pixel dimensions.',
    howItWorks:
      'Your browser decodes the uploaded image onto a white-backed HTML5 Canvas matching the original width and height, then re-encodes it with lossy JPEG compression at the exact quality ratio you selected. Processing takes place locally in browser memory with no image uploads to remote servers.',
    features: [
      'Adjustable compression quality slider from 10% to 100% (default 80%)',
      'White backdrop compositing prevents black backgrounds when compressing transparent PNGs',
      'Displays exact original vs. compressed KB readout and percentage reduction',
      'Runs locally in your browser without file queues or account walls',
    ],
    supportedFormats: {
      input: ['JPG / JPEG', 'PNG', 'WEBP', 'AVIF'],
      output: ['JPG / JPEG'],
      note: 'Outputs JPEG compression. If you need smaller transparent PNG/WEBP files, use Image Resizer with WEBP output.',
    },
    steps: [
      'Drop or select the image you want to compress.',
      'Drag the Quality slider between 10% and 100% (75%–85% usually reduces file weight substantially while keeping photos clean).',
      'Click Process to generate the compressed JPEG in your browser.',
      'Compare original vs. compressed kilobytes and download the file.',
    ],
    useCases: [
      {
        title: 'Improving page speed & Largest Contentful Paint (LCP)',
        detail: 'Reduce heavy 1.5 MB hero banners down to 180–300 KB JPEG files so blog posts and landing pages load faster on mobile connections.',
      },
      {
        title: 'Preparing email & messaging attachments',
        detail: 'Shrink smartphone camera photos before attaching multiple images to work emails or project tickets.',
      },
      {
        title: 'Converting bloated desktop PNG screenshots',
        detail: 'Compress multi-megabyte full-screen PNG captures into compact JPGs when transparency is not required.',
      },
    ],
    limitations: [
      'Output format is always JPG, which does not preserve alpha transparency (transparent areas become solid white).',
      'Re-compressing an already heavily compressed 70% JPG at 90%–100% quality can actually produce a larger file because JPEG encoder tables re-expand quantized blocks.',
      'Very large images (for example 10000 × 8000 px) may exceed mobile browser RAM limits; consider resizing dimensions first in Image Resizer.',
    ],
    troubleshooting: [
      {
        problem: 'Compressed image turned out larger than my original file',
        solution: 'Lower the Quality slider below your original encoding level (for example 65%–75%), or resize pixel dimensions down first using Image Resizer.',
      },
      {
        problem: 'Transparent background became solid white',
        solution: 'Because Image Compressor encodes as JPEG, transparent regions are filled with white. To keep transparency with adjustable quality, use Image Resizer and select WEBP.',
      },
      {
        problem: 'Portal requires strictly under 100 KB or 50 KB',
        solution: 'Use Compress to Target Size (/tools/target-size/), which automatically searches quality and scale steps to fit under your exact KB cap.',
      },
    ],
    faq: [
      {
        q: 'What quality setting works best for everyday web photos?',
        a: 'Starting at 75% to 85% usually removes substantial file weight while keeping faces, textures, and colors natural. Lower percentages shrink files further at the cost of visible compression artifacts.',
      },
      {
        q: 'Can I compress multiple files or reach an exact kilobyte cap?',
        a: 'You can process files one at a time directly in your browser. If you need an image strictly under 50 KB or 100 KB for an application portal, switch to our Compress to Target Size tool.',
      },
      {
        q: 'Does Image Compressor change my pixel width or height?',
        a: 'No. Pixel dimensions stay identical to your source file; only JPEG encoding quality changes. Pair with Image Resizer if you want to reduce dimensions too.',
      },
    ],
    relatedPdfSlugs: ['compress-pdf', 'jpg-to-pdf'],
  },
  {
    slug: 'convert',
    name: 'Image Converter',
    h1: 'Free Image Format Converter — PNG, JPG & WEBP',
    tagline: 'Convert between PNG, JPG, and WEBP.',
    description:
      'Convert images between PNG, JPG, and WEBP formats directly in your browser at full dimensions with clean white fallback for JPEG.',
    seoTitle: 'Online Image Converter — Convert PNG, JPG & WEBP Free | ImageFitHub',
    seoDescription:
      'Convert PNG, JPG, WEBP, and AVIF images into PNG, JPG, or WEBP in your browser. Preserves pixel dimensions and handles JPEG transparency cleanly.',
    category: 'Convert',
    kind: 'canvas',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    overview:
      'Web portals, design apps, CMS uploads, and government forms frequently reject valid photos simply because they are saved in the wrong container format (such as WEBP or AVIF instead of JPG/PNG). ImageFitHub Image Converter transforms browser-readable images into PNG, JPG, or WEBP cleanly.',
    howItWorks:
      'Your browser loads the input image onto a matching-dimension Canvas. For JPG exports, a solid white layer is drawn beneath the image before saving so transparent pixels do not turn black. For PNG and WEBP exports, alpha transparency is preserved intact.',
    features: [
      'Switch cleanly between PNG, JPG, and WEBP outputs without changing pixel width or height',
      'Automatic white (#ffffff) background compositing when exporting transparent graphics to JPG',
      'Alpha transparency preserved for PNG and WEBP conversions',
      'Shows resulting file size in KB before you download',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG', 'JPG / JPEG', 'WEBP'],
      note: 'Choose PNG for lossless transparency, JPG for universal sharing, or WEBP for lighter web assets.',
    },
    steps: [
      'Upload your source image (PNG, JPG, WEBP, or AVIF).',
      'Select PNG, JPG, or WEBP under Output Format.',
      'Click Process to decode and re-encode the file in your browser.',
      'Review the output KB size and click Download.',
    ],
    useCases: [
      {
        title: 'Converting downloaded WEBP web images to JPG or PNG',
        detail: 'Turn saved .webp graphics from browsers into standard .jpg or .png files accepted by PowerPoint, Photoshop, or document portals.',
      },
      {
        title: 'Turning PNG photos into lighter WEBP assets',
        detail: 'Save heavy website hero graphics as compact WEBP while keeping alpha transparency intact.',
      },
      {
        title: 'Extracting static frames cleanly to JPG',
        detail: 'Convert transparent sticker PNGs onto crisp white-background JPGs ready for marketplaces or email.',
      },
    ],
    limitations: [
      'Uses your browser built-in image decoder; proprietary camera RAW formats (CR2, NEF, ARW) and layered PSD files are not supported.',
      'Image Converter encodes JPG and WEBP at the default 80% tool quality setting; if you want fine quality control (1%–100%) alongside resizing, use Image Resizer.',
      'Converting a low-quality compressed JPG into lossless PNG prevents further generation loss, but cannot recover detail already lost in the original JPEG.',
    ],
    troubleshooting: [
      {
        problem: 'Converted PNG became much larger than the original JPG',
        solution: 'That is normal behavior because PNG uses lossless compression whereas JPG discards minor color detail. Use WEBP or keep JPG if small file size is your priority.',
      },
      {
        problem: 'Upload says Could not decode this file as a valid image',
        solution: 'Some browsers do not support niche formats like HEIC or TIFF directly on Canvas. Convert or export as PNG/JPG first on your device if needed.',
      },
    ],
    faq: [
      {
        q: 'Which format should I pick between PNG, JPG, and WEBP?',
        a: 'Pick PNG when you need lossless detail or transparent layers, JPG for maximum compatibility with older software and forms, and WEBP for fast modern web pages.',
      },
      {
        q: 'What happens to transparent areas if I convert to JPG?',
        a: 'JPEG does not store alpha transparency, so transparent areas are filled with clean solid white instead of rendering black.',
      },
      {
        q: 'Does converting change image width or height?',
        a: 'No. Your converted image keeps the exact pixel width and height of the input image.',
      },
    ],
    relatedPdfSlugs: ['jpg-to-pdf', 'pdf-to-jpg'],
  },
  {
    slug: 'crop',
    name: 'Image Cropper',
    h1: 'Online Image Cropper — Trim Photos to Exact Pixels',
    tagline: 'Crop images to any pixel rectangle.',
    description:
      'Trim images to exact X, Y, width, and height pixel coordinates directly in your browser with lossless PNG output.',
    seoTitle: 'Free Online Image Cropper — Crop Photos by Pixels | ImageFitHub',
    seoDescription:
      'Crop images online with exact X, Y, width, and height pixel controls. Trim margins, isolate areas, and download PNG crops in your browser.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    overview:
      'Need to remove distracting edges, isolate a UI region from a screenshot, or frame a photo to exact pixel boundaries? ImageFitHub Image Cropper gives you numeric X/Y origin and width/height controls so every crop is repeatable and pixel-accurate.',
    features: [
      'Pixel-exact X, Y, Width, and Height crop coordinates',
      'Input bounds matched to your uploaded image dimensions',
      'Lossless PNG crop output preserving remaining pixel detail',
      'Local browser processing without server uploads',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Outputs a lossless PNG of the exact selected crop region.',
    },
    steps: [
      'Drop or upload the image you want to crop.',
      'Set the X and Y starting offsets plus the desired crop Width and Height.',
      'Click Process to render the cropped region.',
      'Preview the output and download your cropped image.',
    ],
    faq: [
      {
        q: 'What do the X and Y values mean when cropping?',
        a: 'X is the horizontal distance in pixels from the left edge, and Y is the vertical distance from the top edge where your crop box begins.',
      },
      {
        q: 'Does cropping reduce the quality of the remaining area?',
        a: 'No. The kept pixels are copied at 1:1 scale and exported as a lossless PNG.',
      },
      {
        q: 'Can I crop images for Instagram or YouTube presets automatically?',
        a: 'Yes — check our Social Media Image Resizer or Thumbnail Maker tools for one-click aspect-ratio presets.',
      },
    ],
  },
  {
    slug: 'background-remove',
    name: 'Background Remover',
    h1: 'Free AI Background Remover — Transparent PNG Maker',
    tagline: 'In-browser AI subject isolation.',
    description:
      'Remove photo backgrounds in your browser using an on-device IS-Net neural model and export a transparent PNG.',
    seoTitle: 'Free AI Background Remover — Remove Image Background | ImageFitHub',
    seoDescription:
      'Remove backgrounds from product shots and portraits directly in your browser using on-device IS-Net neural segmentation. Exports transparent PNG with local cache.',
    category: 'AI',
    kind: 'canvas',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    overview:
      'Isolating people, products, or logos manually with lasso tools is tedious. ImageFitHub Background Remover uses an on-device IS-Net segmentation model compiled for WebAssembly and WebGPU to separate the main foreground subject from its background directly inside your browser and export a transparent PNG.',
    howItWorks:
      'Unlike simple color-key erasers, Background Remover lazy-loads the ONNX neural runtime and downloads the IS-Net segmentation weights once into Browser Cache Storage (nothing runs or downloads on the homepage). Your image stays on your device during inference, and subsequent runs reuse the cached model locally.',
    features: [
      'Selectable AI modes: Balanced Quantized INT8 (~40 MB first-use download) or High Precision FP16 (~81 MB)',
      'Clear stage-by-stage progress indicator while loading runtime and running inference',
      'Local Browser Cache Storage saves the model after first run for faster repeat cutouts',
      'Transparent PNG output previewed cleanly over a checkerboard grid',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP'],
      output: ['PNG (with alpha transparency)'],
      note: 'Requires downloading the model (~40 MB Quantized or ~81 MB FP16) + WebAssembly runtime once on first run.',
    },
    steps: [
      'Upload a portrait, product shot, or logo with a clear foreground subject.',
      'Choose Balanced (Quantized INT8) for speed and mobile devices, or High Precision (FP16) for intricate edges.',
      'Click Process and allow 15–30 seconds on first use while your browser caches the model and isolates the foreground.',
      'Inspect the transparent cutout against the checkerboard and download the PNG.',
    ],
    useCases: [
      {
        title: 'Clean product cutouts for e-commerce listings',
        detail: 'Remove tabletop or room backgrounds from shoes, bottles, electronics, or handmade crafts before placing them on marketplace white cards.',
      },
      {
        title: 'Preparing passport & profile photo cutouts',
        detail: 'Strip cluttered indoor backgrounds cleanly into a transparent PNG before placing behind a white passport backdrop or colored avatar ring.',
      },
      {
        title: 'Isolating signatures, stickers, and graphic elements',
        detail: 'Turn photographed objects into transparent PNG overlays for pitch decks, flyers, and social posts.',
      },
    ],
    limitations: [
      'First use downloads roughly 40 MB (Balanced Quantized mode) or 81 MB (High Precision FP16 mode) plus a ~24 MB WebAssembly binary into browser storage—a metered mobile connection may consume data on that initial load.',
      'High-resolution inputs (>2500 px) on lower-memory smartphones can be slow or run out of tab memory; resizing oversized 4K photos down in Image Resizer first helps prevent mobile crashes.',
      'Hair strands, glass/translucent objects, or busy low-contrast backgrounds where foreground colors blend into the wall may leave soft halos.',
      'Not designed for interactive manual brush touch-ups after inference.',
    ],
    troubleshooting: [
      {
        problem: 'First run pauses at downloading model or takes 20–30 seconds',
        solution: 'The browser is downloading and caching the AI model weights for local inference. Wait for the progress bar to complete; your next image will load directly from cache.',
      },
      {
        problem: 'Tab crashes or runs out of memory on mobile',
        solution: 'Make sure Balanced (Quantized) mode is selected instead of High Precision (FP16), and scale giant camera photos below 2000 px first in Image Resizer.',
      },
      {
        problem: 'Parts of a matching shirt or hair got cut out',
        solution: 'Switch from Quantized INT8 to High Precision (FP16) mode and re-run with higher contrast separation between subject and backdrop if possible.',
      },
    ],
    faq: [
      {
        q: 'How big is the first-time download for Background Remover?',
        a: 'Balanced Quantized mode downloads roughly 40 MB of quantized IS-Net weights plus the WebAssembly runtime once and caches them in browser storage. High Precision FP16 downloads roughly 81 MB for maximum edge accuracy.',
      },
      {
        q: 'Are my photos uploaded to an external AI server?',
        a: 'No. Your image is processed locally inside your browser using WebAssembly or WebGPU—files are not sent to remote AI APIs.',
      },
      {
        q: 'How can I put a solid white or colored backdrop behind the cutout?',
        a: 'Download the transparent PNG here, then open Profile Picture Maker or Image Converter (selecting JPG) to layer it cleanly onto a colored or white background.',
      },
    ],
  },
  {
    slug: 'upscale',
    name: 'Image Upscaler',
    h1: 'Online Image Upscaler — Enlarge Images 2x, 3x & 4x',
    tagline: 'Enlarge images 2x, 3x, or 4x with edge sharpening.',
    description:
      'Scale smaller graphics, icons, and photos 2x, 3x, or 4x in your browser using high-quality canvas interpolation and edge sharpening.',
    seoTitle: 'Free Image Upscaler — Enlarge Photos 2x, 3x & 4x Online | ImageFitHub',
    seoDescription:
      'Enlarge small graphics, screenshots, and photos 2x, 3x, or 4x in your browser using high-quality canvas resampling and a sharpening filter.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-fuchsia-600',
    bg: 'bg-fuchsia-50',
    overview:
      'When a small logo, screenshot, or compressed graphic needs higher pixel dimensions for slides, web banners, or print templates, stretching it in a layout editor makes lines muddy. ImageFitHub Image Upscaler enlarges images 2×, 3×, or 4× in your browser and runs an edge-sharpening convolution pass to keep contours defined.',
    howItWorks:
      'ImageFitHub enlarges your image using high-smoothing HTML5 Canvas interpolation (imageSmoothingQuality: "high") and then applies a 3×3 convolution sharpening filter to reinforce edges before exporting as lossless PNG. It is deterministic pixel resampling and sharpening—not a cloud generative neural model.',
    features: [
      'One-click 2×, 3×, and 4× pixel dimension multipliers',
      'High-quality canvas resampling paired with a 3×3 edge-sharpening filter',
      'Exports enlarged lossless PNG output without watermarks',
      'Runs locally in your browser without uploading files',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Exports an enlarged, sharpened lossless PNG file.',
    },
    steps: [
      'Upload a small graphic, screenshot, or photo.',
      'Select your scale multiplier: 2×, 3×, or 4×.',
      'Click Process to resample and sharpen the enlarged canvas.',
      'Preview the output dimensions and download your PNG.',
    ],
    useCases: [
      {
        title: 'Enlarging crisp UI screenshots & icons for Retina decks',
        detail: 'Scale a 400 × 300 px software screenshot 2× up to 800 × 600 px while keeping buttons and borders defined.',
      },
      {
        title: 'Preparing larger print canvases from medium photos',
        detail: 'Step up pixel dimensions 2× cleanly before placing a raster graphic into a flyer or poster layout.',
      },
      {
        title: 'Upscaling clean digital illustrations without JPEG artifacts',
        detail: 'Output lossless PNG so sharpened graphic lines stay free of compression ringing.',
      },
    ],
    limitations: [
      'Uses deterministic canvas interpolation and convolution sharpening rather than generative AI—enlarging tiny or heavily blurred photos cannot hallucinate missing realistic facial textures or fine text.',
      '4× scaling multiplies total pixel count by 16× (for example, a 2000 × 2000 px input becomes 8000 × 8000 px), which requires substantial browser RAM and can fail on mobile devices.',
      'Sharpening may slightly amplify existing JPEG compression blocks or film grain present in heavily compressed sources.',
    ],
    troubleshooting: [
      {
        problem: '4× upscale failed or produced a blank error',
        solution: 'Multiplying a large original by 4× can exceed browser canvas memory limits. Try 2× instead, or downsize oversized inputs first.',
      },
      {
        problem: 'Output looks grainy or halos appear around JPEG text',
        solution: 'Edge sharpening accentuates existing JPEG blocks. Try upscaling from the cleanest original PNG/photo available or pairing with mild brightness/contrast adjustments in Image Enhancer.',
      },
    ],
    faq: [
      {
        q: 'Does Image Upscaler use generative AI to invent lost details?',
        a: 'No. It uses high-quality browser canvas resampling followed by a 3×3 sharpening filter. This improves edge crispness reliably on graphics and clean photos without inventing distorted features, though it cannot recover detail missing from tiny blurry thumbnails.',
      },
      {
        q: 'Which scale factor should I pick?',
        a: 'Start with 2× for most screenshots, avatars, and photos; use 3× or 4× primarily on small graphics under 800 px wide.',
      },
      {
        q: 'Why is the output saved as PNG instead of JPG?',
        a: 'PNG avoids introducing fresh JPEG compression artifacts over sharpened edges. If you need a smaller file afterward, convert it in Image Resizer or Image Converter.',
      },
    ],
  },
  {
    slug: 'jpg-to-png',
    name: 'JPG to PNG',
    h1: 'JPG to PNG Converter — Free Lossless Conversion',
    tagline: 'Convert JPG images to lossless PNG.',
    description:
      'Convert JPEG files into lossless PNG format directly in your browser to avoid further compression loss.',
    seoTitle: 'JPG to PNG Converter — Convert JPEG to PNG Online Free | ImageFitHub',
    seoDescription:
      'Convert JPG and JPEG photos to lossless PNG format online in your browser. Preserves full dimensions with no watermarks or signup.',
    category: 'Convert',
    kind: 'canvas',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    overview:
      'When you need a lossless file for graphic design, UI overlays, or further editing without re-introducing JPEG compression artifacts, converting JPG to PNG is the right move. ImageFitHub converts JPEG images to standard PNG locally in your browser.',
    features: [
      'Fast browser JPEG to PNG conversion',
      'Prevents cumulative JPEG generation loss on future edits',
      'Preserves full original pixel resolution',
      'Client-side processing with direct PNG download',
    ],
    supportedFormats: {
      input: ['JPG', 'JPEG', 'PNG', 'WEBP'],
      output: ['PNG'],
      note: 'Converts your uploaded file into a lossless PNG.',
    },
    steps: [
      'Upload or drop your JPG/JPEG file.',
      'Click Process to convert the file into PNG format.',
      'Check the output file size in KB.',
      'Click Download to save your .png image.',
    ],
    faq: [
      {
        q: 'Will converting JPG to PNG automatically make the background transparent?',
        a: 'Converting changes the file format to PNG, which supports transparency, though solid backgrounds remain opaque until isolated with our Background Remover.',
      },
      {
        q: 'Why is the resulting PNG file larger than the original JPG?',
        a: 'PNG uses lossless compression so pixels are stored without discarding detail, which naturally produces larger files than lossy JPEG.',
      },
      {
        q: 'Can I convert PNG back to JPG later?',
        a: 'Yes, use our PNG to JPG tool whenever you want smaller lossy files for email or web publishing.',
      },
    ],
    relatedPdfSlugs: ['jpg-to-pdf', 'pdf-to-jpg'],
  },
  {
    slug: 'png-to-jpg',
    name: 'PNG to JPG',
    h1: 'PNG to JPG Converter — Fast & Lightweight JPEG Export',
    tagline: 'Convert PNG images to compact JPG.',
    description:
      'Turn PNG images into JPGs to dramatically reduce file size for web and email.',
    seoTitle: 'PNG to JPG Converter — Convert PNG to JPEG Online Free | ImageFitHub',
    seoDescription:
      'Convert heavy PNG screenshots and graphics into lightweight JPG files online. Automatic white background fill for transparent areas, free and private.',
    category: 'Convert',
    kind: 'canvas',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    overview:
      'PNG screenshots and exports can easily weigh several megabytes. Converting PNG to JPG slashes file size for email attachments, forms, and blog posts while automatically filling any transparent areas with clean white so graphics never render with black cutouts.',
    features: [
      'Exports crisp 92%-quality JPEG files for big file size savings',
      'Automatically fills transparent PNG backgrounds with solid white',
      'Clear before-and-after KB size comparison after processing',
      'Runs locally inside your browser without uploading files to a server',
    ],
    supportedFormats: {
      input: ['PNG', 'WEBP', 'AVIF', 'JPG'],
      output: ['JPG / JPEG'],
      note: 'Ideal for turning heavy desktop screenshots into compact, shareable JPEGs.',
    },
    steps: [
      'Upload or drop your PNG image.',
      'Click Process to render the JPEG with a clean white backdrop.',
      'Review the reduced file size in KB.',
      'Download your .jpg file.',
    ],
    faq: [
      {
        q: 'What happens if my PNG has a transparent background?',
        a: 'Because JPG does not support transparency, transparent areas are automatically filled with pure white (#ffffff) before saving.',
      },
      {
        q: 'How much smaller will my JPG be compared to the PNG?',
        a: 'For photographic images or full-screen screenshots, converting PNG to JPG frequently reduces file size by 60% to 85%.',
      },
      {
        q: 'Need an even smaller JPG below a specific KB threshold?',
        a: 'Use our Image Compressor or Compress to Target Size tool after or instead of PNG to JPG.',
      },
    ],
    relatedPdfSlugs: ['jpg-to-pdf', 'compress-pdf'],
  },
  {
    slug: 'webp-convert',
    name: 'WEBP Converter',
    h1: 'Free WEBP Converter — Convert Images to Modern WEBP',
    tagline: 'Convert to modern WEBP format.',
    description:
      'WEBP delivers smaller files than PNG or JPG at the same quality. Great for web performance.',
    seoTitle: 'Free WEBP Converter — Convert PNG & JPG to WEBP | ImageFitHub',
    seoDescription:
      'Convert JPG, PNG, and AVIF images to modern WEBP format in one click. Cut website image weight and boost Core Web Vitals free in your browser.',
    category: 'Convert',
    kind: 'canvas',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    overview:
      'Google WEBP format delivers dramatically smaller files than legacy JPEG and PNG while preserving sharp detail and transparency. ImageFitHub WEBP Converter encodes your photos and graphics into 90%-quality WEBP files ready for modern websites and Core Web Vitals optimization.',
    features: [
      'High-efficiency 90% WEBP encoding for lighter web assets',
      'Preserves alpha transparency from PNG sources automatically',
      'Works with JPG, PNG, AVIF, and existing WEBP inputs',
      'Runs locally in your browser without server uploads',
    ],
    supportedFormats: {
      input: ['JPG / JPEG', 'PNG', 'AVIF', 'WEBP'],
      output: ['WEBP'],
      note: 'Supported by all modern browsers including Chrome, Safari, Firefox, and Edge.',
    },
    steps: [
      'Drop or upload any PNG, JPG, or AVIF image.',
      'Click Process to encode the image as WEBP.',
      'Check the smaller KB output readout.',
      'Download your optimized .webp file.',
    ],
    faq: [
      {
        q: 'Does WEBP keep transparent backgrounds from PNG files?',
        a: 'Yes! Unlike JPG, WEBP supports full alpha transparency, so transparent PNG logos and icons remain transparent.',
      },
      {
        q: 'Why should I use WEBP instead of JPG or PNG on my website?',
        a: 'WEBP images are typically 25–35% smaller than comparable JPGs and much smaller than PNGs, directly improving Largest Contentful Paint (LCP).',
      },
      {
        q: 'Are WEBP files supported everywhere?',
        a: 'All modern desktop and mobile browsers support WEBP. If you ever need legacy compatibility, convert back using our Image Converter.',
      },
    ],
  },
  {
    slug: 'watermark',
    name: 'Image Watermark Tool',
    h1: 'Image Watermark Tool — Add Custom Text Watermarks',
    tagline: 'Add text or logo watermarks.',
    description:
      'Protect your images with custom text or logo watermarks. Adjust opacity, size, and position.',
    seoTitle: 'Free Image Watermark Tool — Add Text Watermark Online | ImageFitHub',
    seoDescription:
      'Stamp custom text watermarks onto photos online for free. Customize watermark text, font size, opacity, and 5 corner/center positions in your browser.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-cyan-600',
    bg: 'bg-cyan-50',
    overview:
      'Before sharing client proofs, portfolio photography, or original artwork online, protect your work with a clean, legible watermark. ImageFitHub lets you customize the watermark text, pixel font size, opacity, and placement across five positions right in your browser.',
    features: [
      'Custom watermark text with crisp outline stroke for visibility on light or dark photos',
      'Adjustable opacity slider (10%–100%) and font size slider (16px–200px)',
      'Five quick placement presets: Top Left, Top Right, Center, Bottom Left, Bottom Right',
      'Browser-based rendering — unwatermarked originals stay on your device during editing',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Exports a crisp watermarked PNG at the original image resolution.',
    },
    steps: [
      'Upload the photo or artwork you want to protect.',
      'Enter your watermark text (for example, your brand or copyright notice).',
      'Adjust opacity, font size, and anchor position.',
      'Click Process and download your watermarked PNG.',
    ],
    faq: [
      {
        q: 'Will my watermark stay readable on bright white backgrounds?',
        a: 'Yes. The watermark text renders in white with a subtle dark outline stroke so it remains legible over both light and dark image areas.',
      },
      {
        q: 'Can I watermark PDFs as well?',
        a: 'Yes! Use our Watermark PDF tool in the PDF section to stamp diagonal watermarks across every page of a PDF document.',
      },
      {
        q: 'Does watermarking reduce my image dimensions?',
        a: 'No. Your watermarked image is exported at the exact pixel dimensions of the original file.',
      },
    ],
    relatedPdfSlugs: ['watermark-pdf'],
  },
  {
    slug: 'thumbnail',
    name: 'Thumbnail Maker',
    h1: 'Free Online Thumbnail Maker — YouTube, Blog & Product Presets',
    tagline: 'Create eye-catching thumbnails.',
    description:
      'Generate thumbnails for YouTube, blog posts, and product galleries at optimal dimensions.',
    seoTitle: 'Thumbnail Maker — YouTube & Blog Thumbnails Online | ImageFitHub',
    seoDescription:
      'Create perfectly sized thumbnails for YouTube (1280×720), blog Open Graph cards (1200×630), and e-commerce squares (800×800) free in your browser.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    overview:
      'Stop guessing pixel dimensions when preparing video covers, article share cards, or storefront grids. ImageFitHub Thumbnail Maker smartly center-crops and scales any photo to official YouTube (1280×720), Blog/OG (1200×630), or Product (800×800) presets.',
    features: [
      'One-click presets for YouTube (1280×720), Blog (1200×630), and Product (800×800)',
      'Automatic cover-fit centering without awkward letterbox bars',
      'High-quality 92% JPEG export suitable for thumbnail uploads',
      'Works on mobile and desktop browsers with zero watermarks',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Exports platform-ready JPEG files under 2 MB for YouTube and CMS uploads.',
    },
    steps: [
      'Upload your source photo or graphic.',
      'Choose a thumbnail preset: YouTube 1280×720, Blog 1200×630, or Product 800×800.',
      'Click Process to auto-fit and export the thumbnail.',
      'Download your ready-to-upload JPG.',
    ],
    faq: [
      {
        q: 'What resolution does YouTube recommend for thumbnails?',
        a: 'YouTube recommends 1280×720 pixels (16:9 aspect ratio) in JPG or PNG under 2 MB — our YouTube preset exports at exact 1280×720.',
      },
      {
        q: 'What is the Blog 1200×630 preset used for?',
        a: '1200×630 is the standard Open Graph (og:image) size used by Facebook, LinkedIn, Slack, Discord, and modern CMS blog featured images.',
      },
      {
        q: 'Need presets for Instagram, TikTok, or Pinterest?',
        a: 'Use our Social Media Image Resizer for 8 dedicated social platform formats.',
      },
    ],
  },
  {
    slug: 'social-resize',
    name: 'Social Media Image Resizer',
    h1: 'Social Media Image Resizer — Instagram, X, LinkedIn & TikTok',
    tagline: 'Perfect sizes for every platform.',
    description:
      'Auto-crop images for Instagram, TikTok, Twitter, LinkedIn, Facebook, and Pinterest.',
    seoTitle: 'Social Media Image Resizer — All Platform Sizes | ImageFitHub',
    seoDescription:
      'Resize and center-crop photos for Instagram Square, Portrait, Stories/Reels, Twitter/X, Facebook, LinkedIn, YouTube, and Pinterest free online.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-pink-600',
    bg: 'bg-pink-50',
    overview:
      'Every social network crops images differently. ImageFitHub Social Media Image Resizer gives you eight up-to-date presets—including Instagram Square (1080×1080), Instagram Portrait (1080×1350), Story/Reel (1080×1920), Twitter/X (1600×900), Facebook (1200×630), LinkedIn (1200×627), YouTube (1280×720), and Pinterest (1000×1500).',
    features: [
      '8 dedicated social presets with exact pixel dimensions labeled',
      'Smart centered cover-crop fills the entire frame without distortion',
      'Crisp 92% JPEG export tailored for social platform uploads',
      'Export one photo across multiple aspect ratios locally in your browser',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Exports exact pixel dimensions matching 2026 social media guidelines.',
    },
    steps: [
      'Upload the image you want to publish.',
      'Select your target platform preset (for example Instagram Portrait 1080×1350).',
      'Click Process to center-crop and resize automatically.',
      'Download the platform-ready JPG.',
    ],
    faq: [
      {
        q: 'Which Instagram format takes up the most feed space?',
        a: 'Instagram Portrait (1080×1350, 4:5 aspect ratio) fills more vertical screen space than square posts and usually drives stronger engagement.',
      },
      {
        q: 'Does the tool stretch my photo to fit the platform size?',
        a: 'No. It uses proportional cover-scaling centered on your image so proportions stay completely natural.',
      },
      {
        q: 'Can I reuse one image for multiple social networks?',
        a: 'Yes — simply select a different platform preset and click Process again without re-uploading your file.',
      },
    ],
  },
  {
    slug: 'passport-photo',
    name: 'Passport Photo Maker',
    h1: 'Free Passport & Visa Photo Maker — Official Country Sizes',
    tagline: 'Format photos to official ID pixel sizes.',
    description:
      'Crop and size headshots to 300 DPI dimensions for US, UK, EU, India, and China Visa applications.',
    seoTitle: 'Free Passport Photo Maker — US, UK, EU, India & Visa Sizes | ImageFitHub',
    seoDescription:
      'Crop and resize passport and visa headshots online for US (2×2 in), UK/EU/India (35×45mm), and China Visa (33×48mm) at 300 DPI dimensions in your browser.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-red-600',
    bg: 'bg-red-50',
    overview:
      'Skip expensive pharmacy booths when sizing a well-lit headshot you already took at home. ImageFitHub Passport Photo Maker formats portraits to exact 300 DPI target dimensions for US Passports (600×600 px / 2×2 in), UK, EU/Schengen, and India Passports (413×531 px / 35×45mm), and China Visas (390×567 px / 33×48mm) directly inside your browser.',
    howItWorks:
      'After you pick a country specification, the workspace paints a solid white (#ffffff) canvas at the matching 300 DPI pixel size, proportionally cover-scales your image centered on that frame so there is zero stretching, and encodes a high-quality 95% JPEG locally in browser memory.',
    features: [
      'Exact 300 DPI pixel presets for US (2×2 in), UK/EU/Schengen/India (35×45mm), and China Visa (33×48mm)',
      'Clean white (#ffffff) backdrop fill and 95% JPEG export for crisp portrait detail',
      'Runs locally in your browser so sensitive ID portraits are not uploaded to a remote server',
      'Pairs cleanly with Background Remover first when replacing a colored wall with white',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG (300 DPI dimensions)'],
      note: 'Sizes and center-crops your uploaded photo. Ensure even lighting and neutral expression before uploading.',
    },
    steps: [
      'Upload a clear, front-facing headshot taken in even lighting against a plain light background.',
      'Choose the country specification (US, UK, EU/Schengen, India, or China Visa).',
      'Click Process to scale and export the portrait at 300 DPI pixel dimensions.',
      'Verify framing against official embassy rules and download your JPG.',
    ],
    useCases: [
      {
        title: 'Digital passport renewal portals',
        detail: 'Format home-taken portraits to 600×600 px (US) or 413×531 px (UK/EU/India) before submitting digital forms.',
      },
      {
        title: 'Visa & work permit applications',
        detail: 'Prepare exact 33×48mm (390×567 px) China Visa or Schengen portrait dimensions quickly.',
      },
      {
        title: 'Two-step white background cleanup',
        detail: 'Cut out an off-white wall with Background Remover first, then composite onto pure white at passport size here.',
      },
    ],
    limitations: [
      'Sizes and center-crops pixels mathematically—it does not verify official biometric rules such as head-to-chin ratio, eye line height, expression, lighting shadows, or glasses glare.',
      'Center cover-scaling can trim the top of hair or shoulders if the input photo is already tightly cropped; use the Crop Tool first to leave breathing room around the head.',
      'Solid colored walls in JPG inputs stay visible unless you isolate the subject in Background Remover beforehand.',
    ],
    troubleshooting: [
      {
        problem: 'Top of head or chin gets clipped in the output',
        solution: 'Your original photo is framed too tightly for that aspect ratio. Crop a wider square/vertical frame with extra space above the head using our Crop Tool first.',
      },
      {
        problem: 'Background looks slightly gray or tinted instead of pure white',
        solution: 'Pass the headshot through Background Remover to get a transparent PNG, then upload that PNG here—transparent areas automatically fill with #ffffff white.',
      },
      {
        problem: 'Application portal rejects file for exceeding KB limit',
        solution: 'Run the formatted 300 DPI passport JPG through Compress to Target Size to fit under strict 50 KB–240 KB portal caps.',
      },
    ],
    faq: [
      {
        q: 'What pixel sizes are used for 300 DPI passport photos?',
        a: 'US 2×2 inch photos are formatted at 600×600 px; 35×45mm UK, EU, and India passport photos are 413×531 px; and 33×48mm China Visa photos are 390×567 px.',
      },
      {
        q: 'Does this guarantee my photo passes government passport approval?',
        a: 'No automated resizer can guarantee approval—governments check pose, lighting, shadows, neutral expression, and exact eye-height framing in addition to pixel dimensions. Always inspect the result against your country’s official guidelines.',
      },
      {
        q: 'Are my ID photos uploaded to any third-party server?',
        a: 'No. Cropping and resizing execute locally inside your browser so your portrait files stay on your device.',
      },
      {
        q: 'What if my photo does not have a plain white background?',
        a: 'Run your headshot through our Background Remover tool first to create a transparent PNG, then upload it here so the canvas fills pure white behind you.',
      },
    ],
  },
  {
    slug: 'profile-picture',
    name: 'Profile Picture Maker',
    h1: 'Profile Picture Maker — Circle & Square Avatars',
    tagline: 'Polished avatars for every platform.',
    description:
      'Create round or square profile pictures optimized for social platforms and websites.',
    seoTitle: 'Free Profile Picture Maker — Circle & Square Avatars | ImageFitHub',
    seoDescription:
      'Create crisp 512×512 circle or square profile pictures with custom background colors for LinkedIn, Discord, GitHub, and X. Free in your browser.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-lime-600',
    bg: 'bg-lime-50',
    overview:
      'Make a strong first impression on LinkedIn, Discord, GitHub, Slack, or X. ImageFitHub Profile Picture Maker centers your portrait inside a crisp 512×512 canvas with your choice of Circle or Square framing and any custom hex background color.',
    features: [
      'Quick toggle between Circle and Square avatar framing',
      'Custom background color picker for transparent cutouts or borders',
      'High-resolution 512×512 PNG output ready for any platform',
      'Pairs seamlessly with our Background Remover for custom color backdrops',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG (512×512)'],
      note: 'Supports transparent PNG headshots layered over any custom solid color.',
    },
    steps: [
      'Upload your portrait or logo.',
      'Select Circle or Square shape and pick your background color.',
      'Click Process to generate the 512×512 avatar.',
      'Download your finished profile picture PNG.',
    ],
    faq: [
      {
        q: 'How do I put a bright colored backdrop behind my portrait?',
        a: 'First isolate your subject with our Background Remover to get a transparent PNG, then upload that cutout here and choose any background color.',
      },
      {
        q: 'What size is the generated avatar?',
        a: 'All profile pictures are exported at 512×512 pixels, which stays sharp across LinkedIn, GitHub, Discord, and X.',
      },
      {
        q: 'Is my photo processed locally?',
        a: 'Yes, avatar cropping and color compositing run locally inside your browser without uploading the image.',
      },
    ],
  },
  {
    slug: 'enhance',
    name: 'Image Enhancer',
    h1: 'Image Enhancer — Auto Contrast, Color & Sharpness',
    tagline: 'One-click contrast, color & clarity boost.',
    description:
      'Improve dull lighting, contrast, color saturation, and edge crispness right in your browser using calibrated image filters.',
    seoTitle: 'Free Online Image Enhancer — Fix Contrast, Color & Sharpness | ImageFitHub',
    seoDescription:
      'Enhance flat or soft photos online in your browser. Adjust enhancement strength to boost contrast, color saturation, brightness, and edge crispness free.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    overview:
      'Flat lighting, muted colors, and soft lens focus can make great moments look lifeless. ImageFitHub Image Enhancer applies a tuned multi-stage browser filter pipeline—balancing contrast, brightness, color saturation, and localized edge sharpening—with a single strength slider.',
    features: [
      'Adjustable enhancement strength slider from 0% to 100%',
      'Balanced contrast, saturation, and brightness calibration',
      'Subtle unsharp convolution pass brings back crisp edge detail',
      'Side-by-side comparison against your original photo',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Exports an enhanced lossless PNG so no compression artifacts are added.',
    },
    steps: [
      'Upload the photo you want to improve.',
      'Set the Enhancement strength slider (50% is a balanced default).',
      'Click Process and compare the enhanced result with the original.',
      'Download your enhanced PNG.',
    ],
    faq: [
      {
        q: 'What enhancement strength should I start with?',
        a: 'Start at 50% for natural-looking punch and clarity, or slide up to 75%–100% for flat scans and washed-out outdoor shots.',
      },
      {
        q: 'Does enhancing alter the photo dimensions or invent new image detail?',
        a: 'No. It preserves your exact pixel width and height and applies calibrated contrast, color, brightness, and edge sharpening rather than generative AI.',
      },
      {
        q: 'Can I apply vintage or monochrome styles instead?',
        a: 'Yes — try our Photo Filters or Black & White Converter tools for stylized looks.',
      },
    ],
  },
  {
    slug: 'rotate',
    name: 'Rotate & Flip Image',
    h1: 'Rotate & Flip Image Online — 90°, 180°, 270° & Mirror',
    tagline: 'Rotate or mirror any image.',
    description:
      'Rotate images by 90, 180 or 270 degrees and flip them horizontally or vertically. Fix sideways phone photos in one click.',
    seoTitle: 'Rotate & Flip Image Online — 90/180/270° & Mirror Free | ImageFitHub',
    seoDescription:
      'Rotate photos 90°, 180°, or 270° and flip horizontally or vertically in one click. Fix sideways phone pictures privately in your browser with no quality loss.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-sky-600',
    bg: 'bg-sky-50',
    overview:
      'Sideways phone photos, inverted scans, and mirrored webcam selfies take seconds to fix. ImageFitHub Rotate & Flip lets you combine 0°, 90°, 180°, or 270° rotation with horizontal or vertical mirroring in a single lossless pass.',
    features: [
      'One-click 0°, 90°, 180°, and 270° rotation presets',
      'Independent Flip horizontal and Flip vertical toggles',
      'Automatic canvas width/height swap for 90° and 270° turns',
      'Lossless PNG output with zero cropping or clipping',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Automatically adjusts canvas dimensions when rotating between portrait and landscape.',
    },
    steps: [
      'Upload your sideways or mirrored image.',
      'Pick a rotation angle (0°, 90°, 180°, or 270°) and optionally toggle Flip horizontal or Flip vertical.',
      'Click Process to transform the image.',
      'Download your properly oriented PNG.',
    ],
    faq: [
      {
        q: 'Will rotating 90° or 270° crop off the edges of a rectangular photo?',
        a: 'No. The output canvas automatically swaps its width and height so the entire rotated image fits without any clipping.',
      },
      {
        q: 'Can I rotate and mirror at the same time?',
        a: 'Yes! You can combine any rotation angle with horizontal and/or vertical flipping in one step.',
      },
      {
        q: 'Need to rotate pages inside a PDF document instead?',
        a: 'Use our Rotate PDF tool to turn PDF pages 90°, 180°, or 270° in your browser.',
      },
    ],
    relatedPdfSlugs: ['rotate-pdf'],
  },
  {
    slug: 'filters',
    name: 'Photo Filters',
    h1: 'Free Online Photo Filters — Sepia, Vintage, Cool, Warm & More',
    tagline: 'Apply color photo filters in browser.',
    description:
      'Add sepia, vintage, cool, warm, high-contrast or invert filters to your photos directly in the browser.',
    seoTitle: 'Free Online Photo Filters — Sepia, Vintage & Color Presets | ImageFitHub',
    seoDescription:
      'Apply Sepia, Vintage, Cool, Warm, High Contrast, Faded, or Invert photo filters online in one click. Browser-based rendering with no signup or watermarks.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-fuchsia-600',
    bg: 'bg-fuchsia-50',
    overview:
      'Give everyday photos consistent mood and color grading without opening heavy desktop editors. Choose from seven curated presets—Sepia, Vintage, Cool, Warm, High Contrast, Faded, or Invert—and export directly in your browser.',
    features: [
      '7 presets: Sepia, Vintage, Cool, Warm, High Contrast, Faded, and Invert',
      'Hardware-accelerated browser canvas filter pipeline',
      'Compare original and filtered previews side by side',
      '92% JPEG export with zero watermarks',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Preserves full input pixel dimensions across all seven color presets.',
    },
    steps: [
      'Upload the photo you want to stylize.',
      'Click one of the 7 filter presets: Sepia, Vintage, Cool, Warm, High contrast, Faded, or Invert.',
      'Click Process to apply the grade.',
      'Download your filtered JPG photo.',
    ],
    faq: [
      {
        q: 'Which filter works best for a retro film look?',
        a: 'Vintage and Faded soften highlights and shift contrast for a nostalgic film feel, while Sepia gives a classic warm monochrome tone.',
      },
      {
        q: 'Can I preview multiple filters on the same photo?',
        a: 'Yes — pick another filter button and click Process again without re-uploading your image.',
      },
      {
        q: 'What if I want pure black and white with custom intensity?',
        a: 'Use our Black & White Converter for an adjustable 0%–100% grayscale slider.',
      },
    ],
  },
  {
    slug: 'grayscale',
    name: 'Black & White Converter',
    h1: 'Black & White Image Converter — Adjustable Grayscale',
    tagline: 'Turn photos into black and white.',
    description:
      'Convert any photo to elegant grayscale with adjustable intensity for a classic monochrome look.',
    seoTitle: 'Black & White Photo Converter — Grayscale Image Online | ImageFitHub',
    seoDescription:
      'Convert color photos into black and white online with an adjustable 0%–100% grayscale intensity slider. Fast, private, and free with no watermarks.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-zinc-700',
    bg: 'bg-zinc-100',
    overview:
      'Whether you want dramatic 100% monochrome portraits or softly desaturated editorial tones, ImageFitHub Black & White Converter gives you smooth control over grayscale intensity directly in your browser.',
    features: [
      'Adjustable grayscale intensity slider from 0% to 100%',
      'Supports full monochrome or subtle muted color desaturation',
      'Side-by-side color vs. black-and-white result comparison',
      'Fast local processing with no account or upload delays',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Exports a clean 92% JPEG at your original photo dimensions.',
    },
    steps: [
      'Upload a color photo.',
      'Set the Intensity slider to 100% for pure black and white, or lower for subtle desaturation.',
      'Click Process to render the monochrome image.',
      'Download your black and white JPG.',
    ],
    faq: [
      {
        q: 'Why is there an intensity slider instead of just an on/off button?',
        a: 'Setting intensity around 60%–80% creates a refined, muted editorial look that keeps subtle skin or sky tones, while 100% produces classic black and white.',
      },
      {
        q: 'Does converting to black and white shrink my image dimensions?',
        a: 'No, your image keeps its exact pixel width and height.',
      },
      {
        q: 'Can I also add borders or vintage presets?',
        a: 'Yes! Try Add Border / Frame for a classic gallery border or Photo Filters for Sepia and Faded looks.',
      },
    ],
  },
  {
    slug: 'blur',
    name: 'Image Blur Tool',
    h1: 'Online Image Blur Tool — Gaussian Blur Backgrounds & Photos',
    tagline: 'Blur photos or soften backgrounds.',
    description:
      'Apply an adjustable Gaussian blur to an entire image — perfect for backgrounds, privacy, and design overlays.',
    seoTitle: 'Free Image Blur Tool — Apply Gaussian Blur Online | ImageFitHub',
    seoDescription:
      'Blur photos and backgrounds online with an adjustable 1px–50px Gaussian blur radius. Create soft hero backdrops or obscure details free in your browser.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    overview:
      'Soft Gaussian-blurred images make clean website hero backgrounds, frosted card backdrops, and privacy-safe previews. ImageFitHub Image Blur Tool lets you dial in any blur radius from 1px to 50px right in your browser.',
    features: [
      'Smooth Gaussian blur radius slider from 1px to 50px',
      'Great for UI backdrop textures, hero overlays, and obfuscation',
      'Side-by-side comparison before downloading',
      'Runs locally — confidential photos stay on your device during editing',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Exports a smooth blurred JPEG at the original pixel resolution.',
    },
    steps: [
      'Upload the image you want to soften or blur.',
      'Adjust the Blur radius slider between 1px and 50px.',
      'Click Process to apply the Gaussian blur.',
      'Download your blurred image.',
    ],
    faq: [
      {
        q: 'What blur radius works best for website background images?',
        a: 'A radius between 8px and 20px creates a smooth, readable backdrop behind overlay typography without losing all color mood.',
      },
      {
        q: 'Should I use Blur or Pixelate for censoring sensitive text?',
        a: 'For censoring license plates, documents, or faces, Pixelate / Censor Tool creates solid mosaic blocks that cannot easily be deblurred.',
      },
      {
        q: 'Are private screenshots uploaded to a server?',
        a: 'No. Blurring executes locally inside your browser canvas.',
      },
    ],
  },
  {
    slug: 'pixelate',
    name: 'Pixelate / Censor Tool',
    h1: 'Pixelate Image Tool — Censor Faces, Text & Sensitive Details',
    tagline: 'Pixelate images to hide details.',
    description:
      'Pixelate photos to censor faces, plates, or sensitive info. Adjustable block size, processed privately in your browser.',
    seoTitle: 'Pixelate Image Online — Censor Photos Locally Free | ImageFitHub',
    seoDescription:
      'Pixelate photos online to hide faces, license plates, or private details. Adjust mosaic block size from 2px to 60px locally in your browser without uploads.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    overview:
      'Sharing screenshots or street photos that contain sensitive details? ImageFitHub Pixelate / Censor Tool downsamples and sharp-upscales your image with imageSmoothingEnabled disabled to produce crisp retro or censor-grade pixel blocks without uploading originals to a remote server.',
    features: [
      'Adjustable pixel block size slider from 2px to 60px',
      'True nearest-neighbor mosaic rendering with crisp block edges',
      'Ideal for privacy redaction or 8-bit retro pixel art effects',
      'Local browser processing — sensitive originals stay on your device',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Outputs a crisp lossless PNG preserving sharp pixel block boundaries.',
    },
    steps: [
      'Upload the photo or screenshot you want to pixelate.',
      'Drag the Block size slider between 2px (fine) and 60px (heavy censorship).',
      'Click Process to generate the pixelated mosaic.',
      'Download your pixelated PNG.',
    ],
    faq: [
      {
        q: 'Why is client-side pixelation important for censoring sensitive images?',
        a: 'Uploading an uncensored ID, document, or private photo to a remote server defeats the purpose of censoring it. On ImageFitHub, the pixelation runs locally in your browser.',
      },
      {
        q: 'What block size hides text reliably?',
        a: 'Larger block sizes (16px–40px depending on image resolution) completely obscure text and facial features.',
      },
      {
        q: 'Can I use this for retro pixel art?',
        a: 'Yes! Lower block sizes like 6px–14px turn photos into sharp 8-bit/16-bit style mosaic art.',
      },
    ],
  },
  {
    slug: 'round-corners',
    name: 'Rounded Corners Maker',
    h1: 'Rounded Corners Image Maker — Transparent PNG Radius',
    tagline: 'Add rounded corners to images.',
    description:
      'Give any image smooth rounded corners with a transparent PNG output. Great for app screenshots and cards.',
    seoTitle: 'Round Image Corners Online — Transparent PNG Maker | ImageFitHub',
    seoDescription:
      'Add smooth rounded corners to any photo or app screenshot online with transparent PNG output. Adjust corner radius 4px–400px free in your browser.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    overview:
      'Give product screenshots, presentation slides, and blog graphics clean modern UI framing. ImageFitHub Rounded Corners Maker clips your image with smooth quadratic curves and exports a transparent PNG so the rounded edges sit cleanly on any background.',
    features: [
      'Adjustable corner radius slider from 4px to 400px',
      'True transparent corners in PNG output (no ugly white triangles)',
      'Automatically caps radius safely to half the shortest image edge',
      'Great for app store previews, pitch decks, and UI cards',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG (transparent corners)'],
      note: 'Exports PNG so rounded outer corners remain fully transparent.',
    },
    steps: [
      'Upload a photo or screenshot.',
      'Set the Corner radius slider (4px–400px) to control how rounded the edges are.',
      'Click Process to clip the corners cleanly.',
      'Download your transparent-corner PNG.',
    ],
    faq: [
      {
        q: 'Will the area outside the rounded corners be white or transparent?',
        a: 'Transparent! The tool clips the canvas and saves as PNG so the corners blend cleanly onto dark or colored slides and pages.',
      },
      {
        q: 'Can I turn a square image into a full circle?',
        a: 'Yes — slide the Corner radius all the way up on a square photo, or use our Profile Picture Maker for circular 512×512 avatars.',
      },
      {
        q: 'Does rounding corners change the overall image size?',
        a: 'No, your image keeps its exact original width and height.',
      },
    ],
  },
  {
    slug: 'border',
    name: 'Add Border / Frame',
    h1: 'Add Border or Frame to Photos — Custom Width & Color',
    tagline: 'Add a colored border to photos.',
    description:
      'Frame your images with a custom-width, custom-color border — ideal for polaroid looks and social posts.',
    seoTitle: 'Add Border to Image Online — Custom Color Photo Frame | ImageFitHub',
    seoDescription:
      'Add a solid colored border or frame around any photo online. Customize border thickness (0px–200px) and pick any hex color free in your browser.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    overview:
      'Make photos stand out in social feeds, portfolios, and print layouts with a clean matte border. Choose any pixel border thickness up to 200px and pick any custom hex color using the built-in color picker.',
    features: [
      'Adjustable border width slider from 0px to 200px',
      'Full-spectrum hex color picker for white, black, or brand-matched frames',
      'Expands canvas outward so none of your original photo is covered',
      'Lossless PNG output ready for Instagram, prints, and portfolios',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Adds the border around your image without cropping any edges.',
    },
    steps: [
      'Upload your photo.',
      'Choose a Border width in pixels and pick a Border color.',
      'Click Process to render the framed image.',
      'Download your bordered PNG.',
    ],
    faq: [
      {
        q: 'Does adding a border cover up the edges of my photo?',
        a: 'No. The canvas expands by twice the border width in both dimensions so 100% of your original image remains visible inside the frame.',
      },
      {
        q: 'How do I get a clean gallery or Polaroid-style white frame?',
        a: 'Keep the border color set to white (#ffffff) and set the border width between 24px and 80px depending on your photo resolution.',
      },
      {
        q: 'Can I combine rounded corners and borders?',
        a: 'Yes — add a border first, download the PNG, and upload it into our Rounded Corners Maker.',
      },
    ],
  },
  {
    slug: 'meme',
    name: 'Meme Generator',
    h1: 'Free Online Meme Generator — Classic Top & Bottom Text',
    tagline: 'Add top and bottom meme text.',
    description:
      'Create classic memes with bold impact-style top and bottom captions. Free, browser-based, and watermark-free.',
    seoTitle: 'Free Meme Generator — Add Top & Bottom Text No Watermark | ImageFitHub',
    seoDescription:
      'Create classic memes online with bold Impact-style top and bottom captions. Zero watermarks, local browser rendering, and free JPEG download.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    overview:
      'Make classic, readable memes without site watermarks stamped in the corner. Enter your top and bottom captions, and ImageFitHub renders bold uppercase white Impact-style typography with crisp black outlines scaled proportionally to your image height.',
    features: [
      'Classic uppercase Impact-style white text with heavy black stroke',
      'Font size and wrapping width scale automatically to match any image size',
      'Zero ImageFitHub watermarks added to your finished meme',
      'Local browser rendering — shareable 92% JPEG output',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Auto-scales caption typography to stay sharp on both small templates and HD photos.',
    },
    steps: [
      'Upload any meme template or photo.',
      'Type your Top text and Bottom text (leave either blank if only using one).',
      'Click Process to render the captions.',
      'Download your watermark-free meme JPG.',
    ],
    faq: [
      {
        q: 'Does this meme generator add a site watermark?',
        a: 'No! Your meme is completely watermark-free and ready to post anywhere.',
      },
      {
        q: 'Can I use only top text or only bottom text?',
        a: 'Yes — simply clear the Top text or Bottom text field and only the remaining caption will be drawn.',
      },
      {
        q: 'Are my meme images saved or shared publicly?',
        a: 'No. Memes are rendered locally inside your browser and never uploaded or published anywhere.',
      },
    ],
  },
  {
    slug: 'favicon',
    name: 'Favicon Generator',
    h1: 'Free Favicon Generator — 16px, 32px, 64px, 180px & 512px PNGs',
    tagline: 'Create favicons from any image.',
    description:
      'Generate crisp square favicons at 16, 32, 64, 180 or 512 pixels for websites and web apps.',
    seoTitle: 'Favicon Generator — Create Website PNG Favicons Free | ImageFitHub',
    seoDescription:
      'Generate crisp square website and PWA favicons at 16×16, 32×32, 64×64, 180×180 (Apple Touch), and 512×512 (PWA) pixels free in your browser.',
    category: 'Convert',
    kind: 'canvas',
    color: 'text-yellow-600',
    bg: 'bg-yellow-50',
    overview:
      'Every website, SaaS dashboard, and Progressive Web App needs crisp square icon assets across browser tabs, iOS home screens, and app manifests. ImageFitHub Favicon Generator converts any logo or image into exact 16, 32, 64, 180, or 512 px square PNG icons.',
    features: [
      '5 standard icon sizes: 16×16, 32×32, 64×64, 180×180 (Apple Touch), 512×512 (PWA)',
      'Automatic centered square cover-crop',
      'Preserves PNG transparency for clean browser tab icons',
      'Generate all needed square sizes from one logo in your browser',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG (square icon)'],
      note: 'Modern browsers natively support <link rel="icon" type="image/png"> at 32×32 and 180×180.',
    },
    steps: [
      'Upload your square or rectangular brand logo.',
      'Select the icon size you need: 16×16, 32×32, 64×64, 180×180, or 512×512.',
      'Click Process to generate the crisp square PNG.',
      'Download and link it in your HTML <head> or web app manifest.',
    ],
    faq: [
      {
        q: 'Which favicon PNG sizes do modern websites need?',
        a: 'Use 32×32 for standard browser tabs, 180×180 for Apple Touch icons on iOS, and 512×512 for Android and PWA manifests.',
      },
      {
        q: 'Does it preserve transparent backgrounds from my PNG logo?',
        a: 'Yes! Transparent pixels stay transparent in the generated PNG favicon.',
      },
      {
        q: 'What if my original logo is rectangular?',
        a: 'The generator center-crops the image evenly into a square so your icon is never squished or stretched.',
      },
    ],
  },
  {
    slug: 'target-size',
    name: 'Compress to Target Size',
    h1: 'Compress Image to Exact KB Size — 20KB, 50KB, 100KB & More',
    tagline: 'Hit an exact file size in KB.',
    description:
      'Compress an image down to a specific file size limit (for example 100 KB) automatically — ideal for forms and uploads.',
    seoTitle: 'Compress Image to Target Size in KB Online Free | ImageFitHub',
    seoDescription:
      'Automatically compress photos to target a strict KB file size limit such as 50 KB, 100 KB, or 200 KB for visa, job, and portal uploads in your browser.',
    category: 'Optimize',
    kind: 'canvas',
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    overview:
      'Government portals, scholarship applications, and job forms often enforce strict maximum upload limits like 50 KB, 100 KB, or 200 KB. Instead of guessing quality sliders repeatedly, enter your exact KB target and let ImageFitHub automatically tune JPEG compression and, if needed, scale dimensions until your file fits.',
    features: [
      'Enter any target file size limit in kilobytes (KB)',
      'Multi-pass adaptive compression tries quality reduction first to preserve full resolution',
      'Automatic proportional fallback scaling if even minimum JPEG quality exceeds the KB limit',
      'Local in-browser processing for ID scans, resumes, and application photos',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Automatically searches quality and scale steps to meet your exact KB limit.',
    },
    steps: [
      'Upload the image you need to shrink under a portal limit.',
      'Enter your target file size in KB (for example 100 or 50).',
      'Click Process and let the optimizer find the highest-quality fit under your limit.',
      'Verify the final KB size and download your JPG.',
    ],
    faq: [
      {
        q: 'How does it reach an exact KB limit without ruining resolution?',
        a: 'First it steps down JPEG compression quality while keeping 100% of your original pixel dimensions. Only if the file is still above your KB target does it gently scale down dimensions.',
      },
      {
        q: 'Is it safe to use for passport or government application uploads?',
        a: 'Yes. Every pass runs strictly inside your browser memory, so personal documents and ID photos are never uploaded anywhere.',
      },
      {
        q: 'What is the smallest target size I can enter?',
        a: 'You can target as low as 5 KB, though 20 KB–200 KB is typical for legible photos and scans.',
      },
    ],
    relatedPdfSlugs: ['compress-pdf', 'jpg-to-pdf'],
  },
];

export function getImageTool(slug: string | undefined): ImageToolDef | undefined {
  return IMAGE_TOOLS.find((tool) => tool.slug === slug);
}

export function getRelatedImageTools(slug: string, count = 4): ImageToolDef[] {
  const current = getImageTool(slug);
  if (!current) return IMAGE_TOOLS.slice(0, count);
  const sameCategory = IMAGE_TOOLS.filter(
    (t) => t.category === current.category && t.slug !== slug
  );
  const otherCategory = IMAGE_TOOLS.filter(
    (t) => t.category !== current.category && t.slug !== slug
  );
  return [...sameCategory, ...otherCategory].slice(0, count);
}
