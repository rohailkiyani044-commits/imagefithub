export interface ToolFaq {
  q: string;
  a: string;
}

export interface SupportedFormats {
  input: string[];
  output: string[];
  note: string;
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
  features: string[];
  supportedFormats: SupportedFormats;
  steps: string[];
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
      'Change image width and height in pixels, export as PNG, JPG, or WEBP with adjustable quality, and compare before-and-after file sizes directly in your browser.',
    seoTitle: 'Free Online Image Resizer — Resize & Export PNG, JPG, WEBP | ImageFitHub',
    seoDescription:
      'Resize PNG, JPG, WEBP, and AVIF images to exact pixel dimensions in your browser. Choose PNG, JPG, or WEBP output, adjust compression quality, and download free.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-sky-600',
    bg: 'bg-sky-50',
    overview:
      'ImageFitHub Image Resizer lets you scale photos, screenshots, and graphics to exact pixel dimensions without installing desktop software. High-quality canvas resampling keeps edges crisp while letting you export directly as JPG, WEBP, or lossless PNG with quality control and live before-and-after file size comparison.',
    features: [
      'Exact width and height pixel controls, presets, and original dimension readout',
      'Maintain aspect ratio toggle to prevent stretching or distortion',
      'Export format selector for JPG, WEBP, and PNG with 1%–100% quality control (default 85%)',
      'Live before-and-after KB comparison and size change percentage directly in your browser',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG / JPEG', 'WEBP', 'PNG'],
      note: 'PNG and WEBP preserve alpha transparency; JPG fills transparent areas with a solid white background.',
    },
    steps: [
      'Upload or drop your image into the workspace.',
      'Enter target width and height in pixels or choose a dimension preset, keeping Maintain aspect ratio enabled if needed.',
      'Select your output format (JPG, WEBP, or PNG) and adjust the Image Quality slider (default 85% for JPG/WEBP).',
      'Click Process, check the output dimensions and file size savings, and download your resized image.',
    ],
    faq: [
      {
        q: 'How do I resize an image without distorting it?',
        a: 'Keep the Maintain aspect ratio checkbox enabled. When you edit the width, the height automatically recalculates in proportion to the original image.',
      },
      {
        q: 'Which output format should I choose — PNG, JPG, or WEBP?',
        a: 'Choose WEBP for the smallest web file sizes with optional transparency, JPG for universal photo sharing (no transparency), or PNG for lossless sharp graphics and screenshots.',
      },
      {
        q: 'Are my photos uploaded to a server when resizing?',
        a: 'No. Resizing and format encoding run 100% locally in your browser using HTML5 Canvas, so your images never leave your device.',
      },
      {
        q: 'What is the maximum resolution I can resize?',
        a: 'You can resize images up to any dimension supported by your browser canvas, typically 8000×8000 pixels or higher depending on device RAM.',
      },
    ],
    relatedPdfSlugs: ['jpg-to-pdf', 'pdf-to-jpg'],
  },
  {
    slug: 'compress',
    name: 'Image Compressor',
    h1: 'Free Online Image Compressor — Reduce File Size',
    tagline: 'Shrink file sizes without losing quality.',
    description:
      'Reduce image file size by up to 80% using smart compression. Perfect for websites, email, and social media.',
    seoTitle: 'Image Compressor — Shrink Photo File Size Online Free | ImageFitHub',
    seoDescription:
      'Compress JPG, PNG, and WEBP images up to 80% smaller in seconds. Adjust compression quality with real-time KB output readout, 100% free in your browser.',
    category: 'Optimize',
    kind: 'canvas',
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    overview:
      'Oversized images slow down websites, trigger Core Web Vitals warnings, and bounce email attachments. Our browser-based Image Compressor lets you dial in the exact balance between visual fidelity and kilobyte savings so pages load faster without noticeable artifacts.',
    features: [
      'Fine-grained quality slider from 10% to 100%',
      'Exact compressed output size displayed in KB before downloading',
      'Ideal for speeding up LCP scores and reducing web page weight',
      'Private client-side compression with no file queues or daily caps',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG'],
      note: 'Exports optimized JPEG encoding tuned for photographic and web compression.',
    },
    steps: [
      'Upload the image you want to shrink.',
      'Drag the Quality slider between 10% and 100% (75%–85% is ideal for most web photos).',
      'Click Process and review the output file size in KB.',
      'Download your compressed image immediately.',
    ],
    faq: [
      {
        q: 'What quality setting gives the best balance of size and clarity?',
        a: 'A quality setting between 75% and 85% usually cuts file size by 50–80% while remaining visually indistinguishable from the original photo.',
      },
      {
        q: 'Need to hit an exact kilobyte limit like 100 KB?',
        a: 'Try our Compress to Target Size tool, which automatically iterates quality and scale until your image fits under your exact KB budget.',
      },
      {
        q: 'Is there a limit on how many images I can compress?',
        a: 'No. Because compression runs directly on your own device, you can compress as many images as you like for free.',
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
      'Instantly convert images between the most common formats. Choose your output format and download.',
    seoTitle: 'Online Image Converter — Convert PNG, JPG & WEBP Free | ImageFitHub',
    seoDescription:
      'Convert images between PNG, JPG, and WEBP formats instantly in your browser. Clean background handling for JPG exports and fast local processing.',
    category: 'Convert',
    kind: 'canvas',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    overview:
      'Different apps, CMS platforms, and print workflows require specific image formats. ImageFitHub Image Converter transforms PNG, JPG, WEBP, or AVIF files into clean PNG, JPG, or WEBP outputs in a single click—automatically compositing transparent areas onto white when converting to JPEG.',
    features: [
      'One-click switching between PNG, JPG, and WEBP output formats',
      'Automatic white background fill when saving transparent images as JPG',
      'Preserves full pixel dimensions without cropping or watermarks',
      'Runs privately in your browser with instant file size preview',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG', 'JPG', 'WEBP'],
      note: 'Choose PNG for lossless transparency, JPG for broad compatibility, or WEBP for web performance.',
    },
    steps: [
      'Upload your source image in PNG, JPG, WEBP, or AVIF format.',
      'Select your desired output format: PNG, JPG, or WEBP.',
      'Click Process to convert the file locally.',
      'Download the converted image.',
    ],
    faq: [
      {
        q: 'Which output format should I choose: PNG, JPG, or WEBP?',
        a: 'Use PNG when you need transparency or sharp graphics/text, JPG for universal photo sharing, and WEBP for the smallest modern web file sizes.',
      },
      {
        q: 'What happens to transparent backgrounds when converting to JPG?',
        a: 'Because JPEG does not support alpha transparency, our converter fills transparent pixels with a clean solid white background instead of turning them black.',
      },
      {
        q: 'Does converting change image dimensions?',
        a: 'No. Your converted file keeps the exact pixel width and height of the original upload.',
      },
    ],
    relatedPdfSlugs: ['jpg-to-pdf', 'pdf-to-jpg'],
  },
  {
    slug: 'crop',
    name: 'Image Cropper',
    h1: 'Online Image Cropper — Trim Photos to Exact Pixels',
    tagline: 'Crop images to any aspect ratio.',
    description:
      'Trim images to the exact area you need. Square, portrait, landscape, or custom ratios.',
    seoTitle: 'Free Online Image Cropper — Crop Photos by Coordinates | ImageFitHub',
    seoDescription:
      'Crop images online with exact X, Y, width, and height pixel precision. Trim borders, isolate subjects, and download clean PNG crops free in your browser.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    overview:
      'Need to remove distracting edges, isolate a UI region from a screenshot, or frame a photo to exact pixel boundaries? ImageFitHub Image Cropper gives you numeric X/Y origin and width/height controls so every crop is repeatable and pixel-accurate.',
    features: [
      'Pixel-exact X, Y, Width, and Height crop coordinates',
      'Bounded input limits matched to your uploaded image dimensions',
      'Lossless PNG crop output preserving full color clarity',
      'Works offline in your browser with zero server uploads',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Outputs a crisp lossless PNG of the exact selected crop region.',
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
        a: 'No. The kept pixels are copied directly at 1:1 scale and exported as a lossless PNG.',
      },
      {
        q: 'Can I crop images for Instagram or YouTube presets automatically?',
        a: 'Yes! For one-click platform aspect ratios, check out our Social Media Image Resizer or Thumbnail Maker tools.',
      },
    ],
  },
  {
    slug: 'background-remove',
    name: 'Background Remover',
    h1: 'Free AI Background Remover — Transparent PNG Maker',
    tagline: 'One-click subject isolation.',
    description:
      'Automatically remove backgrounds from photos using neural edge detection. Get transparent PNGs in seconds.',
    seoTitle: 'Free AI Background Remover — Remove Image Background | ImageFitHub',
    seoDescription:
      'Remove photo backgrounds automatically with in-browser AI neural edge detection. Create transparent PNG cutouts for products and portraits—100% free and private.',
    category: 'AI',
    kind: 'canvas',
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    overview:
      'Isolate people, products, logos, and objects from cluttered backgrounds without manual lasso tracing. Powered by an on-device neural segmentation model, ImageFitHub Background Remover runs right inside your browser and outputs a ready-to-use transparent PNG over a checkerboard preview.',
    features: [
      'On-device AI segmentation model with live loading and progress percentage',
      'Clean alpha-channel transparency previewed on a checkerboard grid',
      'Great for e-commerce product cutouts, portraits, and stickers',
      'Total privacy — your photos are processed locally in WebAssembly/WebGPU',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP'],
      output: ['PNG (with alpha transparency)'],
      note: 'First use downloads the compact quantized IS-Net model and CPU WebAssembly runtime once and caches them in browser storage for repeat runs.',
    },
    steps: [
      'Upload a photo with a clear foreground subject.',
      'Click Process and allow a few seconds for the local AI model to initialize on first use.',
      'Inspect the transparent cutout on the checkerboard result preview.',
      'Download your transparent PNG.',
    ],
    faq: [
      {
        q: 'Why does the first run take 15–30 seconds?',
        a: 'On your first use, your browser downloads the quantized AI segmentation model and WebAssembly runtime (with an optional High Precision FP16 mode) and saves them in Browser Cache Storage. Later runs reuse the local cache and finish much faster.',
      },
      {
        q: 'Are my photos sent to an external AI server?',
        a: 'No. The neural network runs locally inside your browser using WebGPU or WebAssembly, keeping sensitive portraits and product photos private.',
      },
      {
        q: 'What format is the cutout saved in?',
        a: 'Cutouts are exported as PNG files with full alpha transparency so you can layer them on any backdrop.',
      },
    ],
  },
  {
    slug: 'upscale',
    name: 'Image Upscaler',
    h1: 'Free Image Upscaler — Enlarge Images 2x, 3x & 4x',
    tagline: 'Enlarge photos up to 4x without blur.',
    description:
      'Increase image resolution using AI upscaling. Great for low-res photos, old scans, and small assets.',
    seoTitle: 'Free Image Upscaler — Enlarge Photos 2x to 4x Online | ImageFitHub',
    seoDescription:
      'Upscale low-resolution photos, screenshots, and graphics 2x, 3x, or 4x in your browser with high-quality resampling and edge sharpening. Free and private.',
    category: 'AI',
    kind: 'canvas',
    color: 'text-fuchsia-600',
    bg: 'bg-fuchsia-50',
    overview:
      'Small thumbnails, compressed web graphics, and vintage scans often look soft when stretched. ImageFitHub Image Upscaler enlarges your image by 2×, 3×, or 4× and applies a crisp sharpening convolution pass to restore edge definition without server round-trips.',
    features: [
      'Selectable 2×, 3×, and 4× resolution multipliers',
      'High-quality canvas scaling paired with an edge-sharpening convolution filter',
      'Restores crispness on small logos, portraits, and old scans',
      'Lossless PNG output with zero watermarks or account walls',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['PNG'],
      note: 'Exports an enlarged, sharpened lossless PNG file.',
    },
    steps: [
      'Upload a low-resolution photo or small graphic.',
      'Choose 2×, 3×, or 4× as your upscale factor.',
      'Click Process to upscale and sharpen the image.',
      'Download the high-resolution PNG result.',
    ],
    faq: [
      {
        q: 'Which upscale factor should I pick?',
        a: 'Use 2× for moderate web resizing or crisp UI screenshots, and 3× or 4× when preparing small images for larger displays or print layouts.',
      },
      {
        q: 'How does the upscaler prevent blurry edges?',
        a: 'After high-quality bilinear/bicubic upsampling, it runs a 3×3 sharpening kernel over the pixel data to tighten edge contrast.',
      },
      {
        q: 'Can I also enhance colors and lighting after upscaling?',
        a: 'Yes — pair it with our AI Image Enhancer to boost contrast, vibrance, and clarity.',
      },
    ],
  },
  {
    slug: 'jpg-to-png',
    name: 'JPG to PNG',
    h1: 'JPG to PNG Converter — Free Lossless Conversion',
    tagline: 'Convert JPG images to lossless PNG.',
    description:
      'Change JPEG files into PNG format for transparency support and lossless quality.',
    seoTitle: 'JPG to PNG Converter — Convert JPEG to PNG Online Free | ImageFitHub',
    seoDescription:
      'Convert JPG and JPEG photos to lossless PNG format online for free. Fast browser conversion with no signup, no watermarks, and instant download.',
    category: 'Convert',
    kind: 'canvas',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    overview:
      'When you need a lossless file for graphic design, UI overlays, or further editing without re-introducing JPEG compression artifacts, converting JPG to PNG is the right move. ImageFitHub converts any JPEG image to standard 24-bit PNG locally in milliseconds.',
    features: [
      'Instant one-click JPEG to PNG conversion',
      'Prevents cumulative JPEG generation loss on future edits',
      'Preserves full original pixel resolution',
      '100% client-side processing with instant PNG download',
    ],
    supportedFormats: {
      input: ['JPG', 'JPEG', 'PNG', 'WEBP'],
      output: ['PNG'],
      note: 'Converts your uploaded file into an uncompressed-artifact lossless PNG.',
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
        a: 'PNG uses lossless compression so every pixel is stored accurately without discarding detail, which naturally produces larger files than lossy JPEG.',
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
      'Instant KB size comparison after processing',
      'Runs completely inside your browser — nothing is uploaded',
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
      'High-efficiency 90% WEBP encoding for fast website loading',
      'Preserves alpha transparency from PNG sources automatically',
      'Works with JPG, PNG, AVIF, and existing WEBP inputs',
      'Zero server uploads — instant client-side browser conversion',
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
      'Before sharing client proofs, portfolio photography, or original artwork online, protect your work with a clean, legible watermark. ImageFitHub lets you customize the watermark text, pixel font size, opacity, and placement across five positions in seconds.',
    features: [
      'Custom watermark text with crisp outline stroke for visibility on light or dark photos',
      'Adjustable opacity slider (10%–100%) and font size slider (16px–200px)',
      'Five quick placement presets: Top Left, Top Right, Center, Bottom Left, Bottom Right',
      'Private browser rendering — raw unwatermarked originals never leave your computer',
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
      'High-quality 92% JPEG export optimized for fast thumbnail uploads',
      'Works instantly on mobile and desktop with zero watermarks',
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
      'Crisp 92% JPEG export tailored for social platform compression',
      'Process one photo across multiple aspect ratios in seconds',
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
    tagline: 'Government-compliant passport photos.',
    description:
      "Create passport, visa, and ID photos to any country's official specifications.",
    seoTitle: 'Free Passport Photo Maker — US, UK, EU, India & Visa Sizes | ImageFitHub',
    seoDescription:
      'Crop and format compliant passport and visa photos online for US (2×2 in), UK/EU/India (35×45mm), and China Visa (33×48mm) at 300 DPI. Free and private.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-red-600',
    bg: 'bg-red-50',
    overview:
      'Skip expensive pharmacy photo booths. ImageFitHub Passport Photo Maker formats headshots to exact 300 DPI government pixel dimensions for US Passports (600×600 / 2×2 in), UK, EU/Schengen, and India Passports (413×531 / 35×45mm), and China Visas (390×567 / 33×48mm) directly on your device.',
    features: [
      'Official 300 DPI presets for US, UK, EU/Schengen, India, and China Visa',
      'Clean white background compositing with high-quality 95% JPEG output',
      '100% private — sensitive ID and biometric portraits never leave your device',
      'Combine with Background Remover first if you need a pure white backdrop',
    ],
    supportedFormats: {
      input: ['PNG', 'JPG / JPEG', 'WEBP', 'AVIF'],
      output: ['JPG (300 DPI dimensions)'],
      note: 'Tip: Use our Background Remover first if your headshot was taken against a colored wall.',
    },
    steps: [
      'Upload a clear, front-facing headshot taken in even lighting.',
      'Choose the country specification (US, UK, EU/Schengen, India, or China Visa).',
      'Click Process to size and format the photo at 300 DPI dimensions.',
      'Download your passport photo JPG.',
    ],
    faq: [
      {
        q: 'What pixel sizes are used for 300 DPI passport photos?',
        a: 'US 2×2 inch photos are formatted at 600×600 px; 35×45mm UK, EU, and India passport photos are 413×531 px; and 33×48mm China Visa photos are 390×567 px.',
      },
      {
        q: 'Are my ID photos uploaded to any third-party server?',
        a: 'Never. Everything executes locally in your browser so your personal photos stay strictly on your device.',
      },
      {
        q: 'What if my photo does not have a plain white background?',
        a: 'Run your headshot through our Background Remover tool first, or take a well-lit photo against a neutral light wall.',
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
      'Instant toggle between Circle and Square avatar framing',
      'Custom background color picker for transparent cutouts or borders',
      'High-resolution 512×512 PNG output ready for any platform',
      'Pairs seamlessly with our AI Background Remover for studio-style backdrops',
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
        q: 'Is my photo kept private?',
        a: 'Yes, avatar cropping and color compositing happen 100% locally in your browser.',
      },
    ],
  },
  {
    slug: 'enhance',
    name: 'AI Image Enhancer',
    h1: 'AI Image Enhancer — Auto Contrast, Color & Sharpness',
    tagline: 'One-click photo enhancement.',
    description:
      'Automatically improve lighting, sharpness, and color using AI. Great for old or low-quality photos.',
    seoTitle: 'Free Photo & AI Image Enhancer — Fix Color & Sharpness | ImageFitHub',
    seoDescription:
      'Enhance dull, flat, or soft photos online in one click. Adjust enhancement strength to boost contrast, color saturation, brightness, and edge crispness free.',
    category: 'AI',
    kind: 'canvas',
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    overview:
      'Flat lighting, muted colors, and soft lens focus can make great moments look lifeless. ImageFitHub Image Enhancer applies a tuned multi-stage pipeline—balancing contrast, brightness, color vibrancy, and localized edge sharpening—with a single strength slider.',
    features: [
      'Adjustable enhancement strength slider from 0% to 100%',
      'Balanced contrast, saturation, and brightness calibration',
      'Subtle unsharp convolution pass brings back crisp texture detail',
      'Instant side-by-side comparison against your original photo',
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
        q: 'Does enhancing alter the photo dimensions?',
        a: 'No, your enhanced image keeps its exact original width and height. To enlarge dimensions too, use our Image Upscaler.',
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
    tagline: 'Apply instant photo filters.',
    description:
      'Add sepia, vintage, cool, warm, high-contrast or invert filters to your photos directly in the browser.',
    seoTitle: 'Free Online Photo Filters — Sepia, Vintage & Color Presets | ImageFitHub',
    seoDescription:
      'Apply Sepia, Vintage, Cool, Warm, High Contrast, Faded, or Invert photo filters online in one click. Instant browser rendering with no signup or watermarks.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-fuchsia-600',
    bg: 'bg-fuchsia-50',
    overview:
      'Give everyday photos consistent mood and color grading without opening heavy desktop editors. Choose from seven curated presets—Sepia, Vintage, Cool, Warm, High Contrast, Faded, or Invert—and export directly in your browser.',
    features: [
      '7 instant presets: Sepia, Vintage, Cool, Warm, High Contrast, Faded, and Invert',
      'Hardware-accelerated browser canvas filter pipeline',
      'Compare original and filtered previews side by side',
      'Fast 92% JPEG export with zero watermarks',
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
      'Instant side-by-side comparison before downloading',
      'Zero uploads — confidential photos stay completely on your device',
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
        a: 'Never. All blurring happens locally in your browser canvas.',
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
    seoTitle: 'Pixelate Image Online — Censor Photos Privately Free | ImageFitHub',
    seoDescription:
      'Pixelate photos online to hide faces, license plates, or private details. Adjust mosaic block size from 2px to 60px with 100% private in-browser processing.',
    category: 'Transform',
    kind: 'canvas',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    overview:
      'Sharing screenshots or street photos that contain sensitive details? ImageFitHub Pixelate / Censor Tool downsamples and sharp-upscales your image with imageSmoothingEnabled disabled to produce crisp retro or censor-grade pixel blocks—all without ever uploading private images.',
    features: [
      'Adjustable pixel block size slider from 2px to 60px',
      'True nearest-neighbor mosaic rendering with crisp block edges',
      'Ideal for privacy redaction or 8-bit retro pixel art effects',
      '100% local processing — sensitive originals never leave your device',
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
        a: 'Uploading an uncensored ID, document, or private photo to a remote server defeats the purpose of censoring it. On ImageFitHub, the original never leaves your computer.',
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
      'Create classic memes with bold impact-style top and bottom captions. Free, instant, and watermark-free.',
    seoTitle: 'Free Meme Generator — Add Top & Bottom Text No Watermark | ImageFitHub',
    seoDescription:
      'Create classic memes online with bold Impact-style top and bottom captions. Zero watermarks, instant browser rendering, and free JPEG download.',
    category: 'Create',
    kind: 'canvas',
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    overview:
      'Make classic, readable memes in seconds without annoying site watermarks stamped in the corner. Enter your top and bottom captions, and ImageFitHub renders bold uppercase white Impact-style typography with crisp black outlines scaled proportionally to your image height.',
    features: [
      'Classic uppercase Impact-style white text with heavy black stroke',
      'Font size and wrapping width scale automatically to match any image size',
      'Zero ImageFitHub watermarks added to your finished meme',
      'Instant private rendering — shareable 92% JPEG output',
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
      'Generate all needed sizes from one logo in seconds',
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
      'Automatically compress photos to hit an exact KB file size limit such as 50 KB, 100 KB, or 200 KB. Ideal for visa, job, and portal uploads—100% free.',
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
      '100% private in-browser processing for ID scans, resumes, and application photos',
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
