import type { SupportedFormats, ToolFaq } from './imageTools';

export interface PdfToolDef {
  slug: string;
  name: string;
  h1: string;
  tagline: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  category: 'Organize' | 'Edit' | 'Convert' | 'Optimize';
  accept: 'pdf' | 'image';
  multiple: boolean;
  color: string;
  bg: string;
  overview: string;
  features: string[];
  supportedFormats: SupportedFormats;
  steps: string[];
  faq: ToolFaq[];
  relatedImageSlugs?: string[];
}

export const PDF_TOOLS: PdfToolDef[] = [
  {
    slug: 'edit-pdf',
    name: 'Edit PDF',
    h1: 'Edit PDF Online Free — Add Text, Sign, Annotate & Organize',
    tagline: 'Add text, sign, annotate and manage pages.',
    description:
      'Add text overlays, signatures, images, highlights, shapes, freehand drawings and organize PDF pages directly in your browser.',
    seoTitle: 'Edit PDF Online Free – Add Text, Sign & Annotate PDF',
    seoDescription:
      'Edit PDF files online for free. Add text, signatures, images, highlights, annotations and manage PDF pages directly in your browser.',
    category: 'Edit',
    accept: 'pdf',
    multiple: false,
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    overview:
      'Need to fill out a form, sign an agreement, highlight key clauses, insert a logo, or rearrange scanned pages without installing desktop software or uploading private files? ImageFitHub Edit PDF gives you a full browser-based document workspace powered locally by PDF.js and pdf-lib. New text is added cleanly as customizable text overlays on top of existing pages rather than rewriting original embedded PDF text streams, and Whiteout places an opaque visual cover box rather than permanent cryptographic redaction.',
    features: [
      'Add movable, resizable text overlays with Helvetica, Times Roman, and Courier fonts, bold/italic, colors, and alignment',
      'Draw or upload reusable signatures and insert PNG, JPG, or WEBP images anywhere on any page',
      'Annotate with highlights, underlines, freehand pen strokes, rectangles, circles, lines, arrows, and visual whiteout boxes',
      'Full page management: rotate clockwise or counterclockwise, reorder, duplicate, delete pages, and toggle page numbers with Undo/Redo history',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)', 'PNG / JPG / WEBP images & signatures'],
      output: ['PDF (.pdf)'],
      note: 'All rendering and PDF assembly runs 100% locally in your browser. Added text sits cleanly as an overlay; whiteout covers visually and is not cryptographic redaction.',
    },
    steps: [
      'Drop or select a PDF document from your device (stays 100% offline in your browser).',
      'Pick a tool from the toolbar: Add Text, Highlight, Draw, Shapes, Whiteout, Signature, or Insert Image.',
      'Drag to position or resize overlays, rotate/reorder/duplicate/delete pages in the page sidebar, and use Undo/Redo anytime.',
      'Click Export & Download PDF to save your edited document immediately.',
    ],
    faq: [
      {
        q: 'Can Edit PDF modify existing embedded text inside a PDF?',
        a: 'No. Like standard browser PDF editors, ImageFitHub lets you add new customizable text overlays on top of pages and visually cover old text using the Whiteout tool, without rewriting original internal PDF text streams.',
      },
      {
        q: 'Is Whiteout the same as secure or permanent redaction?',
        a: 'No. Whiteout places an opaque white cover box over the visual area of the page so it appears covered in the exported document, but it is not cryptographic redaction and should not be relied upon to purge underlying vector text from highly classified files.',
      },
      {
        q: 'Are my PDF documents or signatures uploaded to any server?',
        a: 'Never. Every page preview, signature drawing, annotation, and final PDF export happens completely locally inside your browser.',
      },
      {
        q: 'Can I sign a PDF on my phone or touchscreen laptop?',
        a: 'Yes. The signature pad, freehand drawing tool, and element drag/resize handles work smoothly with touch, stylus, trackpad, and mouse input.',
      },
    ],
    relatedImageSlugs: ['resize', 'crop', 'compress'],
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    h1: 'Merge PDF Files Online — Free PDF Combiner',
    tagline: 'Combine several PDFs into one file.',
    description:
      'Join multiple PDF documents into a single file in the order you choose. Fast, private and completely free.',
    seoTitle: 'Merge PDF Online Free — Combine Multiple PDFs | ImageFitHub',
    seoDescription:
      'Combine two or more PDF files into one document directly in your browser. Zero server uploads, no page limits, and instant download with no signup.',
    category: 'Organize',
    accept: 'pdf',
    multiple: true,
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    overview:
      'Combine contracts, invoices, school packets, or scanned chapters into a single clean PDF without uploading sensitive documents to third-party servers. ImageFitHub Merge PDF copies every page cleanly at full fidelity directly in your browser.',
    features: [
      'Select two or more PDF documents at once in any size',
      'Preserves original page dimensions, fonts, vector graphics, and links',
      '100% client-side merging — confidential files never leave your device',
      'Instant download as merged.pdf with zero watermarks',
    ],
    supportedFormats: {
      input: ['PDF (.pdf, multiple files)'],
      output: ['PDF (.pdf)'],
      note: 'Merges standard unencrypted PDF documents cleanly in selection order.',
    },
    steps: [
      'Select two or more PDF files from your device.',
      'Verify the listed files and their sizes (they merge in listed order).',
      'Click Run Merge PDF to combine all pages into one document.',
      'Download your merged.pdf file immediately.',
    ],
    faq: [
      {
        q: 'Are my PDFs uploaded to a server when merging?',
        a: 'No. Merging runs completely inside your browser using client-side PDF processing, so private contracts and records stay on your device.',
      },
      {
        q: 'How many PDF files can I merge at once?',
        a: 'There is no artificial file count limit — you can combine as many PDFs as your device memory supports.',
      },
      {
        q: 'Need to trim unwanted pages after merging?',
        a: 'Open the merged file in our Remove Pages or Split PDF tool right away.',
      },
    ],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    h1: 'Split PDF Online — Extract a Page Range Free',
    tagline: 'Extract a page range into a new PDF.',
    description:
      'Pull out a specific range of pages from a PDF and save them as a brand new document.',
    seoTitle: 'Split PDF Online Free — Extract Pages from PDF | ImageFitHub',
    seoDescription:
      'Extract any page range from a PDF into a separate file right in your browser. Fast, private PDF splitter with no signup or file size restrictions.',
    category: 'Organize',
    accept: 'pdf',
    multiple: false,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    overview:
      'Need just chapters 3–5 from a 100-page report, or a single signature page from a contract? ImageFitHub Split PDF lets you specify an exact start and end page number and save that range as a crisp standalone PDF in seconds.',
    features: [
      'Exact From page and To page range inputs',
      'Copies only the chosen pages without altering vector clarity or text searchability',
      'Private in-browser extraction — sensitive documents stay offline',
      'Instant download named with your exact page range (e.g., pages-2-5.pdf)',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['PDF (.pdf)'],
      note: 'Automatically clamps page numbers safely to the total pages in your PDF.',
    },
    steps: [
      'Select the PDF document you want to split.',
      'Enter the From page and To page numbers for the range you want to keep.',
      'Click Run Split PDF to extract those pages into a new file.',
      'Download your extracted PDF.',
    ],
    faq: [
      {
        q: 'Can I extract just a single page using Split PDF?',
        a: 'Yes! Set both From page and To page to the same page number (for example, 4 and 4) to export that single page.',
      },
      {
        q: 'Will splitting modify my original PDF file?',
        a: 'No, your original file on disk remains untouched and a brand-new PDF containing only the selected range is created.',
      },
      {
        q: 'What if I want to delete specific pages instead of extracting them?',
        a: 'Use our Remove Pages tool to strip out an unwanted range and keep the rest of the document.',
      },
    ],
  },
  {
    slug: 'remove-pages',
    name: 'Remove Pages',
    h1: 'Remove PDF Pages Online — Delete Unwanted Pages',
    tagline: 'Delete unwanted pages from a PDF.',
    description:
      'Remove a page range from any PDF document and keep everything else exactly as it was.',
    seoTitle: 'Remove Pages from PDF Online Free — Delete PDF Pages | ImageFitHub',
    seoDescription:
      'Delete blank, duplicate, or unwanted pages from a PDF file in your browser. Select a page range to remove and download the cleaned PDF free.',
    category: 'Organize',
    accept: 'pdf',
    multiple: false,
    color: 'text-red-600',
    bg: 'bg-red-50',
    overview:
      'Clean up scanned packets, remove trailing blank sheets, or strip confidential appendices before sharing a document. ImageFitHub Remove Pages deletes your specified page range cleanly while keeping every remaining page untouched.',
    features: [
      'Delete a single page or a contiguous range of pages in one click',
      'Preserves text layers, vector formatting, and layout on all kept pages',
      'Runs 100% locally in your browser for document confidentiality',
      'Zero watermarks or page-count caps',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['PDF (.pdf)'],
      note: 'Safe range validation prevents out-of-bounds page errors.',
    },
    steps: [
      'Upload the PDF document containing pages you want to delete.',
      'Enter the From page and To page range you wish to remove.',
      'Click Run Remove Pages to strip those pages out.',
      'Download your cleaned pages-removed.pdf file.',
    ],
    faq: [
      {
        q: 'How do I delete just one unwanted page?',
        a: 'Enter the same page number in both From page and To page (e.g., From 3 to 3), then click Run Remove Pages.',
      },
      {
        q: 'Does removing pages lower the quality of the remaining pages?',
        a: 'No. Remaining pages are kept intact without re-rendering or rasterizing.',
      },
      {
        q: 'Can I reorganize or combine PDFs afterward?',
        a: 'Yes — combine the cleaned PDF with others using our Merge PDF tool.',
      },
    ],
  },
  {
    slug: 'rotate-pdf',
    name: 'Rotate PDF',
    h1: 'Rotate PDF Pages Online — 90°, 180° & 270° Clockwise',
    tagline: 'Turn every page 90, 180 or 270 degrees.',
    description:
      'Fix sideways or upside-down scans by rotating all pages of your PDF at once.',
    seoTitle: 'Rotate PDF Online Free — Fix Sideways PDF Scans | ImageFitHub',
    seoDescription:
      'Rotate PDF pages 90°, 180°, or 270° clockwise directly in your browser and save permanently. Fast, private, and free with no signup required.',
    category: 'Edit',
    accept: 'pdf',
    multiple: false,
    color: 'text-sky-600',
    bg: 'bg-sky-50',
    overview:
      'Scanned documents and exported CAD/spreadsheet PDFs often open sideways or upside down. ImageFitHub Rotate PDF updates the internal page rotation flags across every page by 90°, 180°, or 270° clockwise and saves a permanently fixed PDF.',
    features: [
      'Rotate pages 90° clockwise, 180° (upside down), or 270° clockwise',
      'Saves permanent page orientation into the output PDF file',
      'Instant non-destructive rotation — text remains sharp and selectable',
      'Processes locally in your browser without uploading private scans',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['PDF (.pdf)'],
      note: 'Adds your chosen angle on top of each page existing PDF rotation metadata.',
    },
    steps: [
      'Select the PDF document you want to orient properly.',
      'Pick 90° clockwise, 180°, or 270° clockwise from the Rotation dropdown.',
      'Click Run Rotate PDF.',
      'Download your permanently rotated PDF.',
    ],
    faq: [
      {
        q: 'Will the PDF stay rotated when someone else opens it?',
        a: 'Yes. Unlike viewer-only rotation buttons, this tool writes the updated rotation permanently into the saved PDF.',
      },
      {
        q: 'Does rotating a PDF reduce resolution or blur text?',
        a: 'No. Page rotation updates PDF metadata cleanly without rasterizing text or vector lines.',
      },
      {
        q: 'Need to rotate a JPG or PNG photo instead?',
        a: 'Use our Rotate & Flip Image tool for photos and graphics.',
      },
    ],
    relatedImageSlugs: ['rotate'],
  },
  {
    slug: 'jpg-to-pdf',
    name: 'JPG to PDF',
    h1: 'JPG to PDF Converter — Turn Images into a Single PDF',
    tagline: 'Turn images into a single PDF document.',
    description:
      'Convert JPG, PNG or WEBP images into one PDF, one image per page, with optional page margins.',
    seoTitle: 'JPG to PDF Converter Online Free — Images to PDF | ImageFitHub',
    seoDescription:
      'Convert JPG, PNG, and WEBP images into a single multi-page PDF online. Choose Fit to image, A4, or US Letter page size and custom margins—100% free.',
    category: 'Convert',
    accept: 'image',
    multiple: true,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    overview:
      'Turn receipts, scanned homework, photo portfolios, or PNG slides into one clean PDF document. ImageFitHub JPG to PDF accepts multiple JPG, PNG, or WEBP images at once and lets you choose Fit to image, A4, or US Letter sizing with adjustable point margins.',
    features: [
      'Batch-convert multiple JPG, PNG, or WEBP images into one PDF',
      'Page size options: Fit to image, standard A4, or US Letter',
      'Adjustable page margin slider from 0pt to 72pt',
      'Automatic centering and aspect-ratio fitting on A4 and Letter sheets',
    ],
    supportedFormats: {
      input: ['JPG / JPEG', 'PNG', 'WEBP', 'AVIF (multiple)'],
      output: ['PDF (.pdf)'],
      note: 'Embeds PNG and JPG natively and converts other browser image types seamlessly.',
    },
    steps: [
      'Select one or more JPG, PNG, or WEBP images.',
      'Pick a Page size (Fit to image, A4, or US Letter) and set your Margin in points.',
      'Click Run JPG to PDF to compile all images into one document.',
      'Download images.pdf.',
    ],
    faq: [
      {
        q: 'Can I mix PNG and JPG images in the same PDF?',
        a: 'Yes! You can select JPG, PNG, WEBP, or a mix of formats together and every image becomes a crisp page in the combined PDF.',
      },
      {
        q: 'What is the difference between Fit to image and A4 / US Letter?',
        a: 'Fit to image sizes each PDF page to match that image dimensions, while A4 and US Letter place every image centered onto uniform print-ready pages.',
      },
      {
        q: 'Need to shrink your images before converting to PDF?',
        a: 'Run them through our Image Compressor or Image Resizer first for a lighter PDF.',
      },
    ],
    relatedImageSlugs: ['compress', 'resize', 'png-to-jpg'],
  },
  {
    slug: 'pdf-to-jpg',
    name: 'PDF to JPG',
    h1: 'PDF to JPG Converter — Export Every PDF Page as Image',
    tagline: 'Export every page as an image.',
    description:
      'Render each page of a PDF into a high quality JPG image you can download individually.',
    seoTitle: 'PDF to JPG Converter Online Free — Render PDF Pages | ImageFitHub',
    seoDescription:
      'Convert every page of a PDF into crisp JPG images in your browser. Choose 1x to 4x render quality scale and download each page privately with zero uploads.',
    category: 'Convert',
    accept: 'pdf',
    multiple: false,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    overview:
      'Need to embed PDF slides into a presentation, share document pages on social media, or edit a flyer as an image? ImageFitHub PDF to JPG renders every page onto a high-DPI canvas at 1× to 4× scale using PDF.js right inside your browser.',
    features: [
      'Adjustable render quality scale from 1× up to 4× high-DPI sharpness',
      'Exports every page cleanly onto a white backdrop as individual JPGs',
      'Shows exact KB/MB file size for every exported page',
      '100% private — your PDF is rendered locally without server uploads',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['JPG (.jpg, one per page)'],
      note: 'Use 2×–3× scale for crisp readable text on retina screens.',
    },
    steps: [
      'Upload the PDF document you want to convert.',
      'Set the Quality scale slider between 1× and 4× (2× is a great default).',
      'Click Run PDF to JPG to render each page.',
      'Download any or all exported page-N.jpg files.',
    ],
    faq: [
      {
        q: 'Which quality scale should I choose for readable text?',
        a: 'The default 2× scale gives crisp text for most documents; bump it to 3× or 4× if you have fine print or high-resolution diagrams.',
      },
      {
        q: 'Does PDF to JPG work on multi-page PDFs?',
        a: 'Yes! Every page in your document is rendered and listed as a separate downloadable JPG file.',
      },
      {
        q: 'Can I convert the exported JPGs to PNG or WEBP afterward?',
        a: 'Yes — open any exported image in our JPG to PNG or WEBP Converter tool.',
      },
    ],
    relatedImageSlugs: ['jpg-to-png', 'webp-convert', 'compress'],
  },
  {
    slug: 'watermark-pdf',
    name: 'Watermark PDF',
    h1: 'Watermark PDF Online — Stamp Diagonal Text on Every Page',
    tagline: 'Stamp text across every page.',
    description:
      'Add a diagonal text watermark to all pages of a PDF with adjustable size and opacity.',
    seoTitle: 'Watermark PDF Online Free — Add Text Stamp to PDF | ImageFitHub',
    seoDescription:
      'Add a custom diagonal text watermark across every page of a PDF online. Customize watermark text, font size, and opacity privately in your browser.',
    category: 'Edit',
    accept: 'pdf',
    multiple: false,
    color: 'text-cyan-600',
    bg: 'bg-cyan-50',
    overview:
      'Mark drafts, confidential reports, invoices, or sample ebooks clearly across every page before distribution. ImageFitHub Watermark PDF stamps bold 45-degree diagonal text across all pages with customizable wording, font size, and transparency.',
    features: [
      'Custom watermark text input (e.g., CONFIDENTIAL, DRAFT, DO NOT COPY)',
      'Adjustable font size (16px–120px) and opacity (5%–100%) sliders',
      'Automatically centered 45° diagonal placement on every page',
      'Zero server uploads — proprietary documents stay on your machine',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['PDF (.pdf)'],
      note: 'Works across mixed portrait and landscape page sizes automatically.',
    },
    steps: [
      'Upload the PDF file you want to watermark.',
      'Type your custom watermark text.',
      'Adjust Font size and Opacity sliders to match your document style.',
      'Click Run Watermark PDF and download watermarked.pdf.',
    ],
    faq: [
      {
        q: 'What opacity works best so the underlying PDF text stays readable?',
        a: 'An opacity between 15% and 30% (default 20%) makes the watermark clearly visible without obscuring tables or body paragraphs.',
      },
      {
        q: 'Is the watermark applied to every page automatically?',
        a: 'Yes, the diagonal text stamp is placed across all pages of the PDF in one pass.',
      },
      {
        q: 'Need to watermark a photo or PNG instead of a PDF?',
        a: 'Use our Image Watermark Tool for custom text watermarks on images.',
      },
    ],
    relatedImageSlugs: ['watermark'],
  },
  {
    slug: 'page-numbers',
    name: 'Add Page Numbers',
    h1: 'Add Page Numbers to PDF Online — Automatic Footer Numbering',
    tagline: 'Number every page automatically.',
    description:
      'Insert clean page numbers at the bottom of every page of your PDF in one click.',
    seoTitle: 'Add Page Numbers to PDF Online Free — Number PDF Pages | ImageFitHub',
    seoDescription:
      'Insert clean page numbers at the bottom center or bottom right of every PDF page. Choose starting page number and download free in your browser.',
    category: 'Edit',
    accept: 'pdf',
    multiple: false,
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    overview:
      'Merged PDFs, compiled legal exhibits, and printed handouts often lack consistent pagination. ImageFitHub Add Page Numbers stamps clean Helvetica page numbers onto the footer of every page with your choice of starting number and bottom-center or bottom-right alignment.',
    features: [
      'Choose any custom starting page number (e.g., start at 1 or continue from 15)',
      'Pick Bottom center or Bottom right alignment',
      'Crisp vector Helvetica typography embedded cleanly into every page',
      '100% browser-based processing with instant download',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['PDF (.pdf)'],
      note: 'Adapts footer coordinates automatically to each page width.',
    },
    steps: [
      'Upload the PDF document you want to paginate.',
      'Set the Start at number and select Bottom center or Bottom right position.',
      'Click Run Add Page Numbers.',
      'Download your numbered.pdf file.',
    ],
    faq: [
      {
        q: 'Can I start numbering from a number other than 1?',
        a: 'Yes! Enter any positive integer in the Start at field—ideal when numbering an appendix or second volume.',
      },
      {
        q: 'Where do the page numbers appear?',
        a: 'Numbers are neatly positioned 24pt from the bottom edge, either centered horizontally or aligned 40pt from the bottom-right corner.',
      },
      {
        q: 'Can I merge several PDFs first and then add continuous page numbers?',
        a: 'Yes — merge your documents with Merge PDF, download merged.pdf, and run it through Add Page Numbers.',
      },
    ],
  },
  {
    slug: 'compress-pdf',
    name: 'Compress PDF',
    h1: 'Compress PDF Online — Optimize & Shrink PDF File Size',
    tagline: 'Rebuild a PDF into a smaller file.',
    description:
      'Optimise and re-save your PDF with object streams to reduce file size where possible.',
    seoTitle: 'Compress PDF Online Free — Reduce PDF File Size | ImageFitHub',
    seoDescription:
      'Optimize and compress PDF files directly in your browser using object stream packing. Compare before and after sizes privately with no uploads.',
    category: 'Optimize',
    accept: 'pdf',
    multiple: false,
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    overview:
      'Bloated PDF exports often store redundant structure tables and uncompressed cross-reference objects. ImageFitHub Compress PDF rebuilds and re-packs your document with PDF 1.5+ object streams directly in your browser without degrading text or vector graphics.',
    features: [
      'Lossless structural compression using PDF object streams',
      'Preserves 100% of text clarity, hyperlinks, and embedded image sharpness',
      'Displays original vs. compressed file sizes immediately',
      'Safe local processing — private statements never leave your device',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['PDF (.pdf)'],
      note: 'Best results on text-heavy, multi-object, or unoptimized PDF exports.',
    },
    steps: [
      'Select the PDF document you want to optimize.',
      'Click Run Compress PDF to rebuild the PDF with compressed object streams.',
      'Compare the output file size against your original upload.',
      'Download compressed.pdf.',
    ],
    faq: [
      {
        q: 'Does Compress PDF blur text or images inside my PDF?',
        a: 'No. It uses lossless structural packing via PDF object streams, keeping every font, vector line, and image at full fidelity.',
      },
      {
        q: 'Why did a scanned-image PDF shrink less than a text PDF?',
        a: 'PDFs made purely of high-resolution scanned JPEGs already store compressed image streams. For image-heavy PDFs, try exporting pages with PDF to JPG, shrinking them with Compress to Target Size, and recombining with JPG to PDF.',
      },
      {
        q: 'Is there a file size limit?',
        a: 'No server upload limit exists because optimization happens directly in your browser.',
      },
    ],
    relatedImageSlugs: ['compress', 'target-size'],
  },
  {
    slug: 'extract-text',
    name: 'PDF to Text',
    h1: 'PDF to Text Extractor — Pull Readable Text from Any PDF',
    tagline: 'Pull all readable text out of a PDF.',
    description:
      'Extract the text content of every page of a PDF and download it as a plain .txt file.',
    seoTitle: 'PDF to Text Converter Online Free — Extract Text from PDF | ImageFitHub',
    seoDescription:
      'Extract all selectable text from PDF documents page by page, preview it inline, and download a clean .txt file—100% free and private in your browser.',
    category: 'Convert',
    accept: 'pdf',
    multiple: false,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    overview:
      'Need to quote sections from a long whitepaper, index meeting transcripts, or copy clean plain text without broken line selections? ImageFitHub PDF to Text parses every page using PDF.js, previews the extracted text with page dividers, and exports a downloadable .txt file.',
    features: [
      'Extracts text page-by-page with clear --- Page N --- markers',
      'Instant scrollable plain-text preview right inside the workspace',
      'One-click download as extracted-text.txt',
      'Private client-side parsing — confidential PDFs stay on your device',
    ],
    supportedFormats: {
      input: ['PDF (.pdf, text-based PDFs)'],
      output: ['Plain Text (.txt)'],
      note: 'Works on all PDFs with embedded text layers (non-scanned digital PDFs).',
    },
    steps: [
      'Upload your PDF document.',
      'Click Run PDF to Text to parse every page locally.',
      'Preview the extracted text directly on screen.',
      'Download extracted-text.txt.',
    ],
    faq: [
      {
        q: 'Why does a scanned image-only PDF return empty text?',
        a: 'PDF to Text extracts embedded digital text layers. If a PDF is purely a flat photo scan without OCR text, consider using PDF to JPG to export pages as images.',
      },
      {
        q: 'Are page breaks preserved in the extracted text?',
        a: 'Yes! Each page is separated with a clear --- Page N --- header so you can trace quotes back to the original page.',
      },
      {
        q: 'Can I copy the text directly without downloading?',
        a: 'Yes, the full extracted text appears in a scrollable preview box right above the download card.',
      },
    ],
  },
];

export function getPdfTool(slug: string | undefined): PdfToolDef | undefined {
  return PDF_TOOLS.find((tool) => tool.slug === slug);
}

export function getRelatedPdfTools(slug: string, count = 4): PdfToolDef[] {
  const current = getPdfTool(slug);
  if (!current) return PDF_TOOLS.slice(0, count);
  return PDF_TOOLS.filter((t) => t.slug !== slug)
    .sort(
      (a, b) =>
        Number(b.category === current.category) - Number(a.category === current.category)
    )
    .slice(0, count);
}
