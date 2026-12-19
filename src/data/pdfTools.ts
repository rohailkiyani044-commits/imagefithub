import type {
  SupportedFormats,
  ToolFaq,
  ToolTroubleshootingItem,
  ToolUseCase,
} from './imageTools';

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
  howItWorks?: string;
  features: string[];
  supportedFormats: SupportedFormats;
  steps: string[];
  useCases?: ToolUseCase[];
  limitations?: string[];
  troubleshooting?: ToolTroubleshootingItem[];
  guides?: Array<{ title: string; body: string }>;
  faq: ToolFaq[];
  relatedPdfSlugs?: string[];
  relatedImageSlugs?: string[];
}

export const PDF_TOOLS: PdfToolDef[] = [
  {
    slug: 'edit-pdf',
    name: 'Edit PDF',
    h1: 'Free Online PDF Editor – Edit Existing Text, Sign & Annotate',
    tagline: 'Edit existing text, add text, sign, annotate and manage pages.',
    description:
      'Select a line to change existing PDF text, or use Add Text to fill in a form. You can also sign, highlight and rearrange pages in your browser.',
    seoTitle: 'Edit PDF Online Free – Change Text & Sign | ImageFitHub',
    seoDescription:
      'Edit selectable PDF text online for free. Fill in blank fields, sign a form or annotate a scanned page in your browser. Download without an account.',
    category: 'Edit',
    accept: 'pdf',
    multiple: false,
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    overview:
      'To correct a typo, choose Edit Text and select the line you want to change. To fill in a blank field, choose Add Text and click where the answer belongs. If you cannot select words on a scanned page, you can still add a note or signature. Editing the original words requires a text layer.',
    howItWorks:
      'The editor reads selectable text in your browser. Some fonts cannot be reused, so replacement text may look different or take up more space. After saving, open the downloaded PDF and check line breaks, signatures and page order before sharing it.',
    features: [
      'Edit or delete existing selectable PDF text lines in place, or add new movable, resizable text boxes (Helvetica, Times Roman, Courier, bold/italic, colors, alignment)',
      'Draw, type, or upload reusable signatures and insert PNG, JPG, or WEBP images anywhere on any page',
      'Annotate with highlights, underlines, strikethroughs, freehand pen, semi-transparent marker, rectangles, circles, lines, arrows, sticky note comments, and visual whiteout',
      'Full page management: rotate, reorder, duplicate, delete pages, insert blank pages, toggle footer page numbers, Undo/Redo history, and Reset Edits',
    ],
    supportedFormats: {
      input: ['PDF (.pdf, unencrypted digital or scanned files)', 'PNG / JPG / WEBP images & signatures'],
      output: ['PDF (.pdf)'],
      note: 'All rendering, existing-text detection, and final PDF export run locally in your browser. Whiteout hides content visually. The underlying text may still be recoverable.',
    },
    steps: [
      'Select or drop an unencrypted PDF file into the browser workspace.',
      'Choose Edit Text (or double-click existing text) to edit or delete original text lines, or select Add Text, Sign, Image, Highlight, Strike, Draw, Marker, Shapes, Note, or Whiteout.',
      'Adjust font family, size, bold/italic, alignment, colors, stroke width, auto-fit, or page order/rotation/blank pages with Undo and Redo anytime.',
      'Click Export & Download PDF to save your updated document locally and continue editing if needed.',
    ],
    guides: [
      {
        title: 'How to edit existing text vs adding new text',
        body: 'Select Edit Text in the toolbar (or double-click any existing line on the page) to modify, restyle, move, resize, or delete existing selectable PDF text. Pick Add Text when you want to place a brand-new text box anywhere on the page, such as filling blank form fields or adding headings.',
      },
      {
        title: 'How fonts and complex PDFs work',
        body: 'For simple unencrypted PDFs using standard single-byte PDF fonts, untouched position/style word edits can update the underlying PDF content stream directly. When a PDF embeds custom or subset fonts (such as ABCDEF+FontName), rotated text, or when you move, resize, or restyle a block, the editor truthfully uses background-matched visual replacement with compatible Helvetica, Times Roman, or Courier standard PDF fonts and optional auto-fit sizing to avoid overlapping adjacent columns.',
      },
      {
        title: 'How annotations and signatures work',
        body: 'Mark up documents using highlights with adjustable opacity, underlines, strikethrough lines, freehand pen drawings, semi-transparent marker strokes, rectangles, circles, lines, arrows, and sticky note comments (exported both visually and as standard PDF comment annotations). Open Sign to draw with mouse/touch, type your name in script/serif/sans styles, or upload a transparent PNG signature image.',
      },
      {
        title: 'How page management works',
        body: 'Use the left page sidebar or top controls to rotate pages 90° left or right, drag or move pages up/down, duplicate pages, delete unwanted sheets, insert blank pages matching your document dimensions, and toggle footer page numbers. Undo, Redo, and Reset Edits keep every change reversible.',
      },
      {
        title: 'Scanned PDFs vs text-based PDFs',
        body: 'Digital PDFs created by word processors or billing systems contain selectable vector text layers that can be clicked and edited directly. Scanned or image-only PDFs store pages as flat photographs without selectable text—the editor automatically notifies you when a scanned page is detected and recommends OCR software for full text recognition, while still letting you cover areas with Whiteout and place new text or signatures on top.',
      },
      {
        title: 'Whiteout vs true secure redaction',
        body: 'Whiteout covers an area on the page. Someone may still be able to copy the text or remove the cover. For sensitive information, use a dedicated redaction tool and verify the exported file before sharing it.',
      },
    ],
    useCases: [
      {
        title: 'Updating invoices, resumes, and agreements',
        detail: 'Fix typos, update dates or dollar totals in existing text lines, and export a clean edited PDF without rebuilding the source file.',
      },
      {
        title: 'Signing contracts & filling forms',
        detail: 'Draw, type, or upload a crisp signature, add typed dates and checkmarks, and save immediately from any desktop or phone.',
      },
      {
        title: 'Reviewing drafts with team feedback',
        detail: 'Combine highlights, strikethroughs, arrows, and sticky note comments while inserting blank pages for notes or appendices.',
      },
    ],
    limitations: [
      'Scanned or image-only PDF pages do not contain a selectable text layer; OCR is required to edit scanned text natively, though you can still annotate, sign, whiteout, and add new text overlays.',
      'Embedded or subsetted custom fonts cannot always be safely rewritten directly at the glyph level; replacement text uses compatible Helvetica, Times Roman, or Courier fonts and indicates the active edit method clearly.',
      'Whiteout can leave the original content in the PDF. Do not use it to remove sensitive information.',
      'Encrypted or password-locked PDFs must be unlocked before loading locally, and very large multi-hundred-page scans depend on available browser memory.',
    ],
    troubleshooting: [
      {
        problem: 'Existing text on a page cannot be clicked or selected',
        solution: 'Check whether the PDF page is a scanned image rather than digital text. If the workspace displays a scanned-PDF notice, use Whiteout over the old region and add new text with Add Text.',
      },
      {
        problem: 'Edited replacement text looks slightly different in typeface from surrounding words',
        solution: 'Many PDFs embed subset fonts that do not expose full character sets for editing. Choose Helvetica, Times Roman, or Courier in the right panel and adjust font size or Auto-fit for a clean match.',
      },
      {
        problem: 'Need to combine multiple edited documents or shrink final file size',
        solution: 'Use Merge PDF to combine files after editing, or run your exported document through Compress PDF to optimize images and PDF streams.',
      },
    ],
    faq: [
      {
        q: 'Can I edit existing text directly inside a PDF for free?',
        a: 'Yes. Select Edit Text or double-click any selectable text line on the page to replace words, adjust font size or color, move, resize, or delete it directly in your browser without paying or signing up.',
      },
      {
        q: 'What is the difference between Edit Text and Add Text?',
        a: 'Edit Text lets you modify or remove existing selectable text blocks from the PDF, while Add Text places a brand-new customizable text box anywhere on the page.',
      },
      {
        q: 'Why does the editor sometimes use a fallback font for existing text?',
        a: 'When a PDF embeds custom or subsetted font glyphs instead of standard PDF fonts, those partial font tables cannot generate arbitrary new letters safely. The editor transparently substitutes Helvetica, Times Roman, or Courier with matched colors and auto-fit sizing.',
      },
      {
        q: 'Is Whiteout the same as permanent PDF redaction?',
        a: 'No. Covered text may still be searchable or selectable. Use a dedicated redaction tool to remove sensitive content.',
      },
      {
        q: 'Are my PDF files uploaded to a server?',
        a: 'No. Your PDF is processed locally in your browser. The document is not uploaded to our editing server.',
      },
      {
        q: 'How do I fill in a PDF form on my phone?',
        a: 'Choose Add Text, tap a blank field and type your answer. Use Sign to add a signature. Open the downloaded copy to check that the text fits each field.',
      },
      {
        q: 'Can I edit text in a scanned PDF?',
        a: 'An image-only scan has no selectable words. You can add text or a signature over the page. To change the original words, first use optical character recognition (OCR) to create a text layer.',
      },
    ],
    relatedPdfSlugs: [
      'merge-pdf',
      'compress-pdf',
      'rotate-pdf',
      'page-numbers',
      'watermark-pdf',
      'jpg-to-pdf',
    ],
    relatedImageSlugs: ['resize', 'crop', 'compress'],
  },
  {
    slug: 'merge-pdf',
    relatedPdfSlugs: ['remove-pages', 'rotate-pdf', 'page-numbers', 'edit-pdf'],
    name: 'Merge PDF',
    h1: 'Merge PDF Files Online — Free PDF Combiner',
    tagline: 'Combine several PDFs into one file.',
    description:
      'Join multiple PDF documents into a single file in the order you choose directly in your browser.',
    seoTitle: 'Merge PDF Online Free — Combine Multiple PDFs | ImageFitHub',
    seoDescription:
      'Combine two or more PDF files into one document directly in your browser. Zero server uploads, local file assembly, and free download with no signup.',
    category: 'Organize',
    accept: 'pdf',
    multiple: true,
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    overview:
      'Combine contracts, invoices, school packets, or scanned chapters into a single clean PDF without uploading documents to external servers. ImageFitHub Merge PDF copies pages cleanly at full vector and font fidelity directly inside your browser.',
    howItWorks:
      'When you click Run Merge PDF, your browser lazy-loads pdf-lib, reads each selected file buffer in order, copies every page resource into one fresh PDFDocument container, and generates a downloadable merged.pdf Blob entirely in client memory.',
    features: [
      'Select two or more PDF documents at once directly in your browser',
      'Preserves original page dimensions, selectable text, fonts, and vector graphics',
      'Client-side page assembly — documents stay on your device without server queues',
      'Download merged.pdf with zero watermarks added',
    ],
    supportedFormats: {
      input: ['PDF (.pdf, multiple unencrypted files)'],
      output: ['PDF (.pdf)'],
      note: 'Merges standard unencrypted PDF documents cleanly in selection order.',
    },
    steps: [
      'Select two or more PDF files from your device.',
      'Verify the listed files and their sizes (pages combine in the displayed order).',
      'Click Run Merge PDF to combine all pages into one document.',
      'Download your merged.pdf file.',
    ],
    useCases: [
      {
        title: 'Combining contracts and exhibits',
        detail: 'Join a main agreement PDF with signed signature pages, receipts, and ID scans into a single submission file.',
      },
      {
        title: 'Assembling monthly accounting packets',
        detail: 'Bundle separate PDF invoices and bank statements in chronological order for bookkeeping.',
      },
      {
        title: 'Merging exported slides and handouts',
        detail: 'Combine multiple slide decks or homework PDFs into one continuous packet before printing.',
      },
    ],
    limitations: [
      'Maximum combined file size and page count depend on your device’s available browser memory—very large high-DPI scan binders may slow down or exceed mobile RAM caps.',
      'Password-protected or DRM-encrypted PDFs cannot be parsed or merged until unlocked first.',
      'Interactive form state (AcroForms) and document-level bookmark trees may flatten or omit cross-file links during standard page copying.',
    ],
    troubleshooting: [
      {
        problem: 'Merge fails with an encryption or parse error',
        solution: 'One of the selected PDFs is password-locked or malformed. Print or re-save an unencrypted copy before adding it to Merge PDF.',
      },
      {
        problem: 'Pages ended up in the wrong order after merging',
        solution: 'Open the merged file in Edit PDF to drag pages into the exact order you want, or select files again in sequence.',
      },
      {
        problem: 'Combined PDF is too large to email',
        solution: 'Run merged.pdf through Compress PDF for structural optimization, or convert heavy scan pages via PDF to JPG + Image Compressor + JPG to PDF.',
      },
    ],
    faq: [
      {
        q: 'Are my PDFs uploaded to a server when merging?',
        a: 'No. Merging runs locally inside your browser using client-side pdf-lib processing, so contracts and records stay on your device.',
      },
      {
        q: 'How many PDF files can I merge at once?',
        a: 'There is no fixed page-count quota on our end, though very large multi-hundred-megabyte batches are bounded by your browser and device RAM.',
      },
      {
        q: 'Need to trim unwanted pages after merging?',
        a: 'Open the merged file in our Remove Pages or Split PDF tool right away.',
      },
    ],
  },
  {
    slug: 'split-pdf',
    relatedPdfSlugs: ['merge-pdf', 'remove-pages', 'extract-text', 'edit-pdf'],
    name: 'Split PDF',
    h1: 'Split PDF Online — Extract a Page Range Free',
    tagline: 'Extract a page range into a new PDF.',
    description:
      'Choose the first and last pages to keep. For example, selecting pages 3 through 7 creates a new five-page PDF.',
    seoTitle: 'Split PDF Online Free – Extract a Page Range | ImageFitHub',
    seoDescription:
      'Save a range of pages as a separate PDF in your browser. For example, extract pages 3 through 7 from a longer document without changing the original.',
    category: 'Organize',
    accept: 'pdf',
    multiple: false,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    overview:
      'Need just chapters 3–5 from a 100-page report, or a single signature page from a contract? ImageFitHub Split PDF lets you specify an exact start and end page number and save that range as a standalone PDF directly in your browser.',
    features: [
      'Exact From page and To page range inputs',
      'Copies only the chosen pages without altering vector clarity or text searchability',
      'Local in-browser extraction — documents stay on your device',
      'Direct download named with your exact page range (e.g., pages-2-5.pdf)',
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
    relatedPdfSlugs: ['split-pdf', 'merge-pdf', 'page-numbers', 'edit-pdf'],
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
      'Clean up scanned packets, remove trailing blank sheets, or strip extra appendices before sharing a document. ImageFitHub Remove Pages deletes your specified page range cleanly while keeping every remaining page untouched.',
    features: [
      'Delete a single page or a contiguous range of pages in one pass',
      'Preserves text layers, vector formatting, and layout on all kept pages',
      'Runs locally in your browser without file uploads',
      'Clean download with zero added watermarks',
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
    relatedPdfSlugs: ['remove-pages', 'merge-pdf', 'edit-pdf', 'pdf-to-jpg'],
    name: 'Rotate PDF',
    h1: 'Rotate PDF Pages Online — 90°, 180° & 270° Clockwise',
    tagline: 'Turn every page 90, 180 or 270 degrees.',
    description:
      'If the top of the scan points left, choose 90° clockwise. If it points right, choose 270°. For an upside-down document, choose 180°. This rotates every page.',
    seoTitle: 'Rotate PDF Online Free – Turn All Pages | ImageFitHub',
    seoDescription:
      'Fix a sideways scan or an upside-down PDF. Rotate every page 90°, 180° or 270° clockwise in your browser and download the corrected file.',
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
      'Non-destructive metadata rotation — text remains sharp and selectable',
      'Processes locally in your browser without uploading scans',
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
    relatedPdfSlugs: ['rotate-pdf', 'merge-pdf', 'edit-pdf', 'compress-pdf'],
    name: 'JPG to PDF',
    h1: 'JPG to PDF Converter — Turn Images into a Single PDF',
    tagline: 'Turn images into a single PDF document.',
    description:
      'Convert JPG, PNG or WEBP images into one PDF, one image per page, with optional page margins.',
    seoTitle: 'JPG to PDF Converter Online Free — Images to PDF | ImageFitHub',
    seoDescription:
      'Convert JPG, PNG, and WEBP images into a single multi-page PDF online. Choose Fit to image, A4, or US Letter page size and custom margins in your browser.',
    category: 'Convert',
    accept: 'image',
    multiple: true,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    overview:
      'Turn receipts, scanned homework, photo portfolios, or PNG slides into one clean PDF document directly in your browser. ImageFitHub JPG to PDF accepts multiple JPG, PNG, or WEBP images at once and lets you choose Fit to image, A4, or US Letter sizing with adjustable point margins.',
    howItWorks:
      'Your browser lazy-loads pdf-lib, embeds native JPG and PNG byte streams (automatically rasterizing WEBP/AVIF images via canvas into PNG first), creates one PDF page per image sized either to the image pixel dimensions or standard portrait A4 / US Letter sheets, and builds images.pdf locally.',
    features: [
      'Batch-convert multiple JPG, PNG, or WEBP images into one PDF',
      'Page size options: Fit to image, standard A4, or US Letter',
      'Adjustable page margin slider from 0pt to 72pt',
      'Automatic centering and aspect-ratio fitting on A4 and Letter sheets',
    ],
    supportedFormats: {
      input: ['JPG / JPEG', 'PNG', 'WEBP', 'AVIF (multiple)'],
      output: ['PDF (.pdf)'],
      note: 'Embeds PNG and JPG bytes directly and converts other browser image types via canvas.',
    },
    steps: [
      'Select one or more JPG, PNG, or WEBP images in order.',
      'Pick a Page size (Fit to image, A4, or US Letter) and set your Margin in points.',
      'Click Run JPG to PDF to compile all images into one document.',
      'Download images.pdf.',
    ],
    useCases: [
      {
        title: 'Expense receipts & scanned paperwork',
        detail: 'Bundle multiple phone photos of invoices or forms onto uniform US Letter or A4 pages for submission.',
      },
      {
        title: 'Portfolio & design slide exports',
        detail: 'Use Fit to image with 0pt margin to preserve exact slide aspect ratios page by page.',
      },
      {
        title: 'ID front-and-back sheets',
        detail: 'Combine front and back images cleanly into a single document ready for verification portals.',
      },
    ],
    limitations: [
      'Embedding large uncompressed camera photos or PNGs yields a proportionally large PDF and uses device RAM; resize or compress images beforehand for lightweight packets.',
      'A4 and US Letter modes use portrait page framing; very wide landscape images scale proportionally within the portrait width unless using Fit to image.',
      'Raw camera files or HEIC photos not supported natively by your browser must be converted to JPG/PNG before uploading.',
    ],
    troubleshooting: [
      {
        problem: 'Resulting images.pdf is too many megabytes to upload or email',
        solution: 'Large smartphone photos embed at full resolution. Shrink images first in Image Resizer or Image Compressor before creating the PDF.',
      },
      {
        problem: 'Landscape image looks small on an A4 or US Letter page',
        solution: 'Switch Page size to Fit to image so each page automatically adopts the exact width and height ratio of that photo.',
      },
      {
        problem: 'Pages appear in the wrong sequence',
        solution: 'Adjust page sequence after creation using Edit PDF’s page sidebar reorder arrows.',
      },
    ],
    faq: [
      {
        q: 'Can I mix PNG and JPG images in the same PDF?',
        a: 'Yes! You can select JPG, PNG, WEBP, or a mix of formats together and every image becomes a page in the combined PDF.',
      },
      {
        q: 'What is the difference between Fit to image and A4 / US Letter?',
        a: 'Fit to image sizes each PDF page to match that image dimensions, while A4 and US Letter place every image centered onto uniform print-ready sheets.',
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
    relatedPdfSlugs: ['jpg-to-pdf', 'split-pdf', 'rotate-pdf', 'extract-text'],
    name: 'PDF to JPG',
    h1: 'PDF to JPG Converter — Export Every PDF Page as Image',
    tagline: 'Export every page as an image.',
    description:
      'Render each page of a PDF into a high quality JPG image you can download individually.',
    seoTitle: 'PDF to JPG Converter Online Free — Render PDF Pages | ImageFitHub',
    seoDescription:
      'Convert every page of a PDF into crisp JPG images in your browser. Choose 1x to 4x render quality scale and download each page locally with zero uploads.',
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
      'Runs locally in your browser — documents stay on your device',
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
    relatedPdfSlugs: ['edit-pdf', 'page-numbers', 'merge-pdf', 'compress-pdf'],
    name: 'Watermark PDF',
    h1: 'Watermark PDF Online — Stamp Diagonal Text on Every Page',
    tagline: 'Stamp text across every page.',
    description:
      'Type a label such as DRAFT, then adjust its size and opacity. The same diagonal watermark appears on every page.',
    seoTitle: 'Watermark PDF Online Free – Add Text to Every Page | ImageFitHub',
    seoDescription:
      'Mark every PDF page with a diagonal text watermark such as DRAFT or SAMPLE. Adjust the size and opacity before downloading the PDF.',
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
    relatedPdfSlugs: ['merge-pdf', 'remove-pages', 'watermark-pdf', 'edit-pdf'],
    name: 'Add Page Numbers',
    h1: 'Add Page Numbers to PDF Online — Automatic Footer Numbering',
    tagline: 'Number every page automatically.',
    description:
      'Add page numbers to the bottom of every page. If you are combining files, merge them first so the numbering runs continuously.',
    seoTitle: 'Paginate PDF Online – Add Page Numbers Free | ImageFitHub',
    seoDescription:
      'Add page numbers to the bottom of every PDF page. Merge your files first, then number the finished document in one continuous sequence.',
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
      'Browser-based processing with direct PDF download',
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
    relatedPdfSlugs: ['remove-pages', 'split-pdf', 'pdf-to-jpg', 'edit-pdf'],
    name: 'Compress PDF',
    h1: 'Compress PDF Online — Optimize & Shrink PDF File Size',
    tagline: 'Rebuild a PDF into a smaller file.',
    description:
      'Re-pack PDF document structure using object streams to trim overhead without blurring text or images.',
    seoTitle: 'Compress PDF Online Free — Optimize PDF Structure | ImageFitHub',
    seoDescription:
      'Optimize and re-pack PDF files directly in your browser using object stream compression. Compare before and after sizes locally with zero uploads.',
    category: 'Optimize',
    accept: 'pdf',
    multiple: false,
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    overview:
      'Bloated PDF exports from word processors or CAD software often store uncompressed cross-reference tables and redundant document objects. ImageFitHub Compress PDF rebuilds and re-packs your PDF structure with PDF 1.5+ object streams locally in your browser without downsampling embedded photos or degrading vector text.',
    howItWorks:
      'Your browser lazy-loads pdf-lib, parses the PDF document tree, and re-serializes the file with useObjectStreams enabled. That packs structural objects and cross-reference tables cleanly without touching pixel resolution on embedded raster images.',
    features: [
      'Lossless structural compression using PDF object streams',
      'Preserves text sharpness, clickable links, and original embedded image resolution',
      'Displays exact original vs. output file sizes in KB/MB immediately',
      'Local browser optimization — documents stay on your device',
    ],
    supportedFormats: {
      input: ['PDF (.pdf)'],
      output: ['PDF (.pdf)'],
      note: 'Most effective on text-heavy, multi-object, or unoptimized exports; does not lossy-recompress scanned JPEG streams.',
    },
    steps: [
      'Select an unencrypted PDF document you want to optimize.',
      'Click Run Compress PDF to rebuild the file with compressed object streams.',
      'Compare the output file size against your original upload.',
      'Download compressed.pdf if smaller.',
    ],
    useCases: [
      {
        title: 'Cleaning up bloated office/CAD exports',
        detail: 'Re-pack verbose cross-reference tables and metadata structures generated by desktop PDF printers.',
      },
      {
        title: 'Lossless optimization before sharing',
        detail: 'Trim file overhead while keeping fine print, vector charts, and clickable links sharp.',
      },
      {
        title: 'Multi-step scanned PDF reduction workflow',
        detail: 'When heavy scanner JPEGs dominate file size, pair PDF to JPG, Image Compressor, and JPG to PDF for deep byte savings.',
      },
    ],
    limitations: [
      'Performs lossless structural object-stream packing—it does NOT downsample DPI or lossy-recompress large embedded camera photos or full-page scans.',
      'PDFs already exported with object streams enabled, or dominated by large embedded JPEGs, may decrease very slightly or remain roughly the same size.',
      'Encrypted/password-protected PDFs cannot be re-packed until unlocked, and massive files depend on browser memory.',
    ],
    troubleshooting: [
      {
        problem: 'Scanned PDF barely shrank after clicking Run Compress PDF',
        solution: 'Your file size comes from embedded raster scan images rather than PDF table overhead. Export pages via PDF to JPG (1×–2× scale), compress the JPGs with Image Compressor or Compress to Target Size, and recombine using JPG to PDF.',
      },
      {
        problem: 'Compressed output is the same size or a few KB larger',
        solution: 'The source PDF was already compactly packed with object streams. Keep your smaller original file.',
      },
      {
        problem: 'Error when loading a statement or protected document',
        solution: 'Password-protected or encrypted PDFs reject structural rebuilding until opened/decrypted first.',
      },
    ],
    faq: [
      {
        q: 'Does Compress PDF blur text or images inside my PDF?',
        a: 'No. It uses lossless structural packing via PDF object streams, keeping every font, vector line, and embedded image untouched.',
      },
      {
        q: 'Why did a scanned-image PDF shrink less than a text PDF?',
        a: 'PDFs made purely of high-resolution scanned JPEGs already store compressed image streams, and object-stream packing does not resample images. For deep image-heavy PDF compression, export pages with PDF to JPG, shrink them in Image Compressor, and recombine with JPG to PDF.',
      },
      {
        q: 'Is there a file size limit?',
        a: 'No remote upload limit applies since processing happens in browser memory, though very large multi-hundred-megabyte documents are bounded by your device RAM.',
      },
    ],
    relatedImageSlugs: ['compress', 'target-size'],
  },
  {
    slug: 'extract-text',
    relatedPdfSlugs: ['edit-pdf', 'split-pdf', 'pdf-to-jpg', 'remove-pages'],
    name: 'PDF to Text',
    h1: 'PDF to Text – Extract Selectable Text from a PDF',
    tagline: 'Pull all readable text out of a PDF.',
    description:
      'Extract the text content of every page of a PDF and download it as a plain .txt file.',
    seoTitle: 'PDF to Text Converter Online Free — Extract Text from PDF | ImageFitHub',
    seoDescription:
      'Extract selectable text from PDF documents page by page, preview it inline, and download a clean .txt file locally in your browser.',
    category: 'Convert',
    accept: 'pdf',
    multiple: false,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    overview:
      'Need to quote sections from a long whitepaper, index meeting transcripts, or copy clean plain text without broken line selections? ImageFitHub PDF to Text parses every page using PDF.js, previews the extracted text with page dividers, and exports a downloadable .txt file.',
    features: [
      'Extracts text page-by-page with clear --- Page N --- markers',
      'Scrollable plain-text preview right inside the workspace',
      'One-click download as extracted-text.txt',
      'Client-side parsing — files stay on your device without server uploads',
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
