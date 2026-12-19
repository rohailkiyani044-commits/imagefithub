export interface BlogSpecRow {
  placement: string;
  recommended: string;
  minimumOrNotes: string;
  aspectRatio: string;
  format: string;
}

export interface BlogSubSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  specs?: BlogSpecRow[];
  subSections?: BlogSubSection[];
  mistakes?: string[];
  toolLinks?: Array<{ label: string; to: string }>;
}

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  content: string[];
  sections?: BlogSection[];
  faqs?: BlogFaq[];
  conclusion?: {
    heading: string;
    paragraphs: string[];
    links: Array<{ label: string; to: string }>;
  };
}

export const BLOG_POSTS: BlogPost[] = [
  {
    "slug": "photo-under-100kb-same-dimensions",
    "title": "How to Keep a Photo Under 100 KB at the Same Dimensions",
    "excerpt": "Meet a photo upload limit while keeping the required width and height. Follow a 600 × 600 pixel example and check the exported JPG before you submit it.",
    "category": "Optimization",
    "date": "2026-12-20",
    "readTime": "2 min read",
    "content": [
      "Suppose a form asks for a 600 × 600 pixel JPG under 100 KB. Your photo already measures 600 × 600, but the file weighs 182 KB. Start by lowering JPEG quality. Resizing the picture again could make it fail the dimension check."
    ],
    "sections": [
      {
        "id": "check",
        "heading": "Read the upload rules first",
        "paragraphs": [
          "Write down the allowed format, width, height and maximum file size. Check whether the dimensions are exact or a minimum. The numbers in this example are illustrative. Use the requirements printed on your form.",
          "If the image is already the right size, skip resizing. For a rectangular photo that needs to be square, crop it to a square before resizing. Stretching a rectangle into a square will distort the subject."
        ],
        "toolLinks": [
          {
            "label": "Crop a photo",
            "to": "/tools/crop/"
          },
          {
            "label": "Set pixel dimensions",
            "to": "/tools/resize/"
          }
        ]
      },
      {
        "id": "quality",
        "heading": "Reduce JPEG quality in small steps",
        "paragraphs": [
          "Open the image compressor and choose JPG. If the quality control uses percentages, try 85% first. Check the result, then try 80% or 75% if the file is still too large. Start each attempt from the same original to avoid repeatedly compressing an already compressed JPG.",
          "Compare the smallest details at full size. Look at hair, edges around glasses and small lettering. Stop at the highest quality that meets the limit. A sharp 94 KB photo is fine for a 100 KB maximum."
        ],
        "toolLinks": [
          {
            "label": "Compress an image",
            "to": "/tools/compress/"
          }
        ]
      },
      {
        "id": "verify",
        "heading": "Check the downloaded file",
        "paragraphs": [
          "On Windows, right-click the downloaded file and open Properties. General shows the file size. Use Size instead of Size on disk. Under Details, check the width and height. On a Mac, select the file in Finder and press Command-I to see its information.",
          "A 94 KB file at 540 × 540 pixels fails our example even though it passes the size check. If you used automatic compression, the tool may have reduced the dimensions. Return to the original and try manual quality adjustments. If the form allows smaller dimensions, automatic compression can save time."
        ],
        "toolLinks": [
          {
            "label": "Set a KB limit",
            "to": "/tools/target-size/"
          }
        ]
      }
    ],
    "faqs": [
      {
        "q": "Why is a 100 KB photo rejected?",
        "a": "The displayed size may be rounded. Aim a few KB below the limit, then check the required format and dimensions. Make sure you selected the newly downloaded copy."
      },
      {
        "q": "Can every photo fit under 50 KB at full resolution?",
        "a": "No. Fine detail and image noise take space. If the picture becomes unreadable, try a clearer original with a simpler background where the form permits it."
      }
    ]
  },
  {
    "slug": "pdf-font-changes-after-editing",
    "title": "Why PDF Fonts Change After Editing and How to Fix It",
    "excerpt": "Find out why replacement text looks different, clips or wraps in a PDF. Try a one-line test before editing the rest of your document.",
    "category": "PDF",
    "date": "2026-12-20",
    "readTime": "2 min read",
    "content": [
      "If a corrected word looks wider or the bottom of a line disappears, save a test copy before making more changes. One short edit can reveal whether the problem is the font, the available space or the way the PDF was created."
    ],
    "sections": [
      {
        "id": "test",
        "heading": "Try one short replacement",
        "paragraphs": [
          "Open a copy of the PDF and choose Edit Text. Change one short word, such as June to July. Download the result and open it in a second viewer. Compare the edited line with the line above it at 200% zoom.",
          "Look at the shape of the letters and the bottom of the y. Different letter shapes suggest a substitute font. A missing tail on the y suggests clipping. If only the last word disappears, the line may be too wide."
        ],
        "toolLinks": [
          {
            "label": "Open the PDF editor",
            "to": "/pdf/edit-pdf/"
          }
        ]
      },
      {
        "id": "font",
        "heading": "When the letters look different",
        "paragraphs": [
          "A PDF can contain just the characters used when it was created. A new character may be missing from that embedded set. The editor may then use a substitute font whose letters have different widths, even at the same point size.",
          "If exact typography matters, edit the source document with its original font and export a fresh PDF. When you only have the PDF, try a shorter phrase and compare the result before changing other lines."
        ],
        "toolLinks": []
      },
      {
        "id": "wrap",
        "heading": "When text wraps or gets cut off",
        "paragraphs": [
          "Replacing “May” with “September” takes more room. If the next line overlaps or disappears, undo the edit and try an accepted abbreviation such as “Sep”. Check whether the form requires a particular date format first.",
          "For an empty form field, use Add Text to place a separate answer. Leave room for letters that extend below the baseline. Reopen the saved PDF and inspect the whole page at normal size."
        ],
        "toolLinks": []
      },
      {
        "id": "scan",
        "heading": "When you cannot select the words",
        "paragraphs": [
          "Try selecting a sentence and copying it into a plain text editor. If nothing comes through, the page may be a scan. A text extraction tool can check for readable text, although an empty result alone cannot prove the page is a scan.",
          "Use OCR to recognize words in an image-only document. Check names and numbers after recognition. To sign a scan or add a note, you can place it directly over the page without recognizing the original text."
        ],
        "toolLinks": [
          {
            "label": "Check for selectable text",
            "to": "/pdf/extract-text/"
          }
        ]
      }
    ],
    "faqs": [
      {
        "q": "Can I hide the old text with a white box?",
        "a": "A white box can leave the original words searchable or selectable. For sensitive information, use dedicated redaction software and verify the exported copy."
      },
      {
        "q": "Why does my PDF look fine until I download it?",
        "a": "The preview and the saved file may use different fonts or rendering methods. Compare the downloaded copy in two viewers before sharing it."
      }
    ]
  },
  {
    slug: 'image-optimization-guide-2026',
    title: 'The Complete Image Optimization Guide for 2026',
    excerpt:
      'Everything you need to know about compressing, resizing, and serving images for maximum speed without losing quality.',
    date: '2026-06-10',
    readTime: '8 min read',
    category: 'Optimization',
    content: [
      'Image optimization is the single highest-leverage performance improvement most websites can make. On a typical marketing page, images account for over 60% of total page weight — meaning every byte you can shave off translates directly into faster load times, better Core Web Vitals, and higher conversion rates.',
      'The three fundamentals are format, dimensions, and compression. Use WEBP or AVIF for photographs, PNG for graphics with transparency, and SVG for icons and logos. Always resize images to the largest dimensions they will actually be displayed at — serving a 4000px hero image to a 1200px viewport is wasted bandwidth.',
      'Compression should be aggressive but perceptually lossless. For JPGs, 75–85% quality is usually indistinguishable from the original. For WEBP, you can often go as low as 70%. Batch-processing tools make it trivial to apply consistent settings across an entire library.',
      'Finally, use responsive images. The srcset attribute lets browsers pick the best size for each viewport, and lazy loading defers offscreen images until the user scrolls near them. Combined, these techniques can cut image payload by 70% or more.',
    ],
  },
  {
    slug: 'social-media-image-sizes-cheatsheet',
    title:
      'Social Media Image Sizes: Complete Guide for Facebook, Instagram, YouTube, LinkedIn, Pinterest and Other Platforms',
    excerpt:
      'Exact pixel dimensions, recommended vs. minimum sizes, aspect ratios, safe zones, and format settings for Facebook, Instagram, YouTube, LinkedIn, Pinterest, X, and TikTok.',
    date: '2026-05-22',
    readTime: '12 min read',
    category: 'Guides',
    content: [
      'Uploading an image at arbitrary dimensions causes social networks to auto-crop heads, clip banner headlines on mobile, or apply heavy server-side recompression that leaves typography blurry. Starting from each platform’s target pixel dimensions and aspect ratio prevents distortion before you hit publish.',
      'Across platforms, keep two distinct measurements in mind: recommended upload dimensions for crisp rendering on high-DPI screens, and minimum accepted dimensions or central safe zones where UI elements like profile avatars and captions never overlap.',
    ],
    sections: [
      {
        id: 'facebook-image-sizes',
        heading: 'Facebook Image Sizes',
        paragraphs: [
          'Facebook crops banners differently between wide desktop monitors and tall mobile viewports. Preparing cover graphics with a centered text safe zone ensures logos and taglines remain visible without getting cut off at the top, bottom, or left edge.',
        ],
        specs: [
          {
            placement: 'Page Cover Photo',
            recommended: '851 × 315 px (1702 × 630 px at 2×)',
            minimumOrNotes: 'Displays ~820 × 312 px desktop / 640 × 360 px mobile; keep text inside centered 640 × 312 px safe zone',
            aspectRatio: '16:9 / ~2.7:1',
            format: 'JPG (fast) or PNG (text/logo)',
          },
          {
            placement: 'Profile Picture',
            recommended: '320 × 320 px or 800 × 800 px',
            minimumOrNotes: 'Displays ~170 × 170 px desktop / 128 × 128 px mobile inside circular crop',
            aspectRatio: '1:1',
            format: 'PNG (logos) / JPG (photos)',
          },
          {
            placement: 'Shared Link Preview (OG Image)',
            recommended: '1200 × 630 px',
            minimumOrNotes: 'Minimum 600 × 315 px for large preview cards',
            aspectRatio: '1.91:1',
            format: 'JPG or PNG under 8 MB',
          },
          {
            placement: 'Feed Image (Square / Portrait)',
            recommended: '1080 × 1080 px or 1080 × 1350 px',
            minimumOrNotes: 'Portrait 4:5 takes up more mobile feed height without cropping',
            aspectRatio: '1:1 or 4:5',
            format: 'JPG (80–85% quality)',
          },
        ],
        subSections: [
          {
            id: 'facebook-practical-tips',
            heading: 'Practical Tip for Facebook Covers and Link Cards',
            paragraphs: [
              'If your Page cover contains sharp typography or brand marks, export a crisp PNG at 1702 × 630 px (keeping total file size reasonable) and keep every word centered inside the middle 640 × 312 px region so mobile cropping leaves headlines intact. For blog or store link previews, always verify your 1200 × 630 px og:image asset before sharing.',
            ],
          },
        ],
        toolLinks: [
          { label: 'Resize for Facebook with Image Resizer', to: '/tools/resize/' },
          { label: 'Use Social Media Image Resizer presets', to: '/tools/social-resize/' },
        ],
      },
      {
        id: 'instagram-image-sizes',
        heading: 'Instagram Image Sizes',
        paragraphs: [
          'Instagram prioritizes vertical framing across feed posts, Reels, and Stories because taller assets naturally hold mobile screen space. At the same time, profile grid thumbnails now display vertical previews, making framing consistency critical.',
        ],
        specs: [
          {
            placement: 'Feed Portrait (Recommended)',
            recommended: '1080 × 1350 px',
            minimumOrNotes: 'Minimum width 320 px; safest cross-tool portrait aspect ratio',
            aspectRatio: '4:5',
            format: 'JPG or PNG',
          },
          {
            placement: 'Tall Portrait (Mobile Grid / App)',
            recommended: '1080 × 1440 px',
            minimumOrNotes: 'Supported natively on mobile; profile grid tiles preview at 3:4 center crop',
            aspectRatio: '3:4',
            format: 'JPG (85% quality)',
          },
          {
            placement: 'Feed Square',
            recommended: '1080 × 1080 px',
            minimumOrNotes: 'Note: 1:1 posts preview inside 3:4 profile grid tiles with vertical framing',
            aspectRatio: '1:1',
            format: 'JPG or PNG',
          },
          {
            placement: 'Feed Landscape',
            recommended: '1080 × 566 px',
            minimumOrNotes: 'Supports aspect ratios down to 1.91:1 horizontally',
            aspectRatio: '1.91:1',
            format: 'JPG',
          },
          {
            placement: 'Stories & Reels',
            recommended: '1080 × 1920 px',
            minimumOrNotes: 'Keep top ~14% (250 px) and bottom ~20%–35% clear of UI buttons and captions',
            aspectRatio: '9:16',
            format: 'JPG or PNG',
          },
          {
            placement: 'Profile Picture',
            recommended: '320 × 320 px (upload 640 × 640 px)',
            minimumOrNotes: 'Displays as a small circle; avoid corner text',
            aspectRatio: '1:1',
            format: 'JPG or PNG',
          },
        ],
        subSections: [
          {
            id: 'instagram-safe-zones',
            heading: 'Instagram Grid Cropping and Reels Safe Zones',
            paragraphs: [
              'Even when you publish a 9:16 Reels cover image at 1080 × 1920 px, the cover thumbnail shown on your profile grid is cropped closer to 3:4 (and at least 420 × 654 px scaled). Keep faces, product titles, and hooks comfortably inside the center area rather than near the top status bar or bottom caption overlay.',
            ],
          },
        ],
        toolLinks: [
          { label: 'Crop portraits accurately with Image Cropper', to: '/tools/crop/' },
          { label: 'Preview circular Profile Picture framing', to: '/tools/profile-picture/' },
        ],
      },
      {
        id: 'youtube-image-sizes',
        heading: 'YouTube Image Sizes',
        paragraphs: [
          'YouTube serves the exact same channel banner across smartphones, laptops, tablets, and 4K smart TVs. Unlike a simple feed photo, your channel art relies strictly on a multi-device safe area.',
        ],
        specs: [
          {
            placement: 'Channel Banner (Channel Art)',
            recommended: '2560 × 1440 px',
            minimumOrNotes: 'Minimum upload 2048 × 1152 px; text & logos safe area on all devices: center 1235 × 338 px; max 6 MB',
            aspectRatio: '16:9',
            format: 'JPG, PNG, GIF, or BMP',
          },
          {
            placement: 'Video Thumbnail',
            recommended: '1280 × 720 px (or up to 3840 × 2160 px)',
            minimumOrNotes: 'Minimum width 640 px; max 2 MB for mobile uploads (higher caps on desktop Studio)',
            aspectRatio: '16:9',
            format: 'JPG, PNG, or GIF',
          },
          {
            placement: 'Channel Profile Icon',
            recommended: '800 × 800 px',
            minimumOrNotes: 'Minimum 98 × 98 px display; circular crop; max 4 MB',
            aspectRatio: '1:1',
            format: 'PNG, JPG, GIF, or BMP',
          },
        ],
        subSections: [
          {
            id: 'youtube-thumbnail-weight',
            heading: 'Keeping Thumbnails Sharp Under 2 MB',
            paragraphs: [
              'A 1280 × 720 px or 1920 × 1080 px PNG thumbnail with detailed photography can easily exceed YouTube’s 2 MB limit on mobile and fail upload validation. Exporting as JPG at 85%–90% quality or running it through an image compressor keeps bold thumbnail text legible while keeping file sizes around 200–500 KB.',
            ],
          },
        ],
        toolLinks: [
          { label: 'Design 16:9 YouTube covers with Thumbnail Maker', to: '/tools/thumbnail/' },
          { label: 'Shrink thumbnails under 2 MB with Image Compressor', to: '/tools/compress/' },
        ],
      },
      {
        id: 'linkedin-image-sizes',
        heading: 'LinkedIn Image Sizes',
        paragraphs: [
          'LinkedIn enforces different banner proportions for personal profiles compared to Company Pages. Using a personal banner template on a business page results in awkward vertical stretching or clipped edges.',
        ],
        specs: [
          {
            placement: 'Personal Profile Cover Banner',
            recommended: '1584 × 396 px',
            minimumOrNotes: 'Bottom-left corner sits behind your profile portrait on desktop; max 8 MB',
            aspectRatio: '4:1',
            format: 'JPG or PNG',
          },
          {
            placement: 'Company Page Cover Banner',
            recommended: '1512 × 256 px (or 1128 × 191 px min)',
            minimumOrNotes: 'Official wide Page header ratio; max 3 MB',
            aspectRatio: '~5.9:1',
            format: 'JPG or PNG',
          },
          {
            placement: 'Profile Photo / Company Logo',
            recommended: '400 × 400 px (or 800 × 800 px)',
            minimumOrNotes: 'Company minimum 268 × 268 px; personal portraits scale cleanly up to high-res square; max 8 MB',
            aspectRatio: '1:1',
            format: 'JPG or PNG',
          },
          {
            placement: 'Shared Link Preview (og:image)',
            recommended: '1200 × 627 px',
            minimumOrNotes: 'Avoid width below 200 px or link card falls back to tiny thumbnail; max 5 MB',
            aspectRatio: '1.91:1',
            format: 'JPG or PNG',
          },
          {
            placement: 'Feed Images (Square / Vertical)',
            recommended: '1200 × 1200 px or 1080 × 1350 px',
            minimumOrNotes: 'Vertical 4:5 prevents side whitespace on mobile feed',
            aspectRatio: '1:1 or 4:5',
            format: 'JPG or PNG',
          },
        ],
        toolLinks: [
          { label: 'Resize LinkedIn banners in Image Resizer', to: '/tools/resize/' },
        ],
      },
      {
        id: 'pinterest-image-sizes',
        heading: 'Pinterest Image Sizes',
        paragraphs: [
          'Pinterest’s visual waterfall grid rewards vertical imagery, yet excessively tall infographic pins are automatically cut off below a 1:2.1 ratio in the main home feed.',
        ],
        specs: [
          {
            placement: 'Standard Vertical Pin (Recommended)',
            recommended: '1000 × 1500 px',
            minimumOrNotes: 'Recommended 2:3 ratio; pins taller than 1:2.1 (over 2100 px height at 1000 px width) risk feed truncation',
            aspectRatio: '2:3',
            format: 'PNG or JPG (max 20 MB)',
          },
          {
            placement: 'Profile Picture',
            recommended: '600 × 600 px (165 × 165 px min display)',
            minimumOrNotes: 'Circular crop across profile & pin attribution',
            aspectRatio: '1:1',
            format: 'JPG or PNG',
          },
          {
            placement: 'Board Cover',
            recommended: '600 × 600 px',
            minimumOrNotes: 'Square cover preview inside profile tabs',
            aspectRatio: '1:1',
            format: 'JPG or PNG',
          },
        ],
        toolLinks: [
          { label: 'Create exact 1000 × 1500 Pins in Image Resizer', to: '/tools/resize/' },
        ],
      },
      {
        id: 'x-and-tiktok-image-sizes',
        heading: 'X (Twitter) and TikTok Image Sizes',
        paragraphs: [
          'Both X and TikTok re-frame imagery automatically between profile grids and timeline feeds. Planning for the secondary crop ensures headlines never disappear.',
        ],
        specs: [
          {
            placement: 'X Header Banner',
            recommended: '1500 × 500 px',
            minimumOrNotes: 'Bottom-left edge is partially covered by profile avatar on desktop',
            aspectRatio: '3:1',
            format: 'JPG or PNG (max 5 MB)',
          },
          {
            placement: 'X In-Feed Image',
            recommended: '1200 × 675 px (or 1600 × 900 px) / 1080 × 1080 px',
            minimumOrNotes: '16:9 landscape prevents timeline auto-crop; max 5 MB photos',
            aspectRatio: '16:9 or 1:1',
            format: 'JPG, PNG, or WEBP',
          },
          {
            placement: 'X Profile Picture',
            recommended: '400 × 400 px',
            minimumOrNotes: 'Displays as 200 × 200 px circle',
            aspectRatio: '1:1',
            format: 'JPG or PNG (max 2 MB)',
          },
          {
            placement: 'TikTok Cover / Photo Mode',
            recommended: '1080 × 1920 px',
            minimumOrNotes: 'Profile grid crops cover previews down to center 1080 × 1080 px square',
            aspectRatio: '9:16',
            format: 'JPG or PNG',
          },
          {
            placement: 'TikTok Profile Picture',
            recommended: '400 × 400 px (200 × 200 px min)',
            minimumOrNotes: 'Circular mask on videos and profile header',
            aspectRatio: '1:1',
            format: 'JPG or PNG',
          },
        ],
      },
      {
        id: 'formats-quality-file-size',
        heading: 'Recommended Image Formats, Quality Settings, and File Sizes',
        paragraphs: [
          'Pixel dimensions only solve half the problem. Uploading an oversized 12 MB uncompressed PNG photograph triggers heavy automatic re-encoding on every major network, adding visible compression blocks around faces and text.',
        ],
        subSections: [
          {
            id: 'choosing-jpg-png-webp',
            heading: 'JPG vs. PNG vs. WEBP for Social Uploads',
            paragraphs: [
              'Choose the output format based on image content rather than using one file type everywhere:',
            ],
            bullets: [
              'Use JPG at 80%–85% quality for camera photos, portraits, lifestyle scenes, and gradients. You get crisp detail at a fraction of PNG file weight.',
              'Use PNG for crisp brand logos, UI screenshots, flat geometric illustrations, or graphics requiring transparent backgrounds.',
              'Use WEBP when publishing directly on websites, blogs, and modern portals that support WEBP, where 75%–85% quality yields smaller payloads than JPG.',
              'If converting a transparent PNG logo or product cutout to JPG, verify a clean white or solid backdrop is applied first so transparent regions do not turn black.',
            ],
          },
        ],
        toolLinks: [
          { label: 'Export PNG, JPG, or WEBP with Quality control', to: '/tools/resize/' },
          { label: 'Convert formats with Image Converter', to: '/tools/convert/' },
          { label: 'Hit exact KB limits with Target Size Compressor', to: '/tools/target-size/' },
        ],
      },
      {
        id: 'common-mistakes-workflows',
        heading: 'Common Image Sizing Mistakes and Practical Export Workflows',
        paragraphs: [
          'Most blurry banners and awkward crops stem from a handful of repeatable habits:',
        ],
        mistakes: [
          'Upscaling tiny 300 px images to 1920 px without enhancing detail, resulting in blocky artifacts.',
          'Placing logos or headlines along the far left or bottom edge of Facebook or LinkedIn banners where avatars and mobile crops overlap.',
          'Uploading 4000 × 3000 px uncropped landscape camera photos to Instagram Stories instead of trimming to 1080 × 1920 px first.',
          'Uploading multi-megabyte raw screenshots as PNG when a compressed 85% JPG or WEBP looks identical and avoids aggressive platform re-compression.',
        ],
        subSections: [
          {
            id: 'workflow-example',
            heading: 'Example Workflow: Preparing One Photo for Two Platforms',
            paragraphs: [
              'Suppose you shot a vertical product photo at 3000 × 4000 px (8.4 MB) and need both an Instagram Feed post and a YouTube thumbnail:',
              '1) For Instagram Feed, open the photo in ImageFitHub Image Resizer, keep aspect ratio locked, set width to 1080 px (4:5 or 3:4 crop via Image Cropper first if needed), choose JPG at 85% quality, and check the before/after KB readout (~180–300 KB).',
              '2) For the YouTube thumbnail, crop the main subject horizontally to 16:9 first, resize to 1280 × 720 px, and export as JPG at 85%–90% quality so the file stays well under YouTube’s 2 MB threshold.',
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'What is the safest universal size for shared link previews across social networks?',
        a: '1200 × 630 pixels (1.91:1 aspect ratio) works cleanly for Open Graph link cards across Facebook, X, LinkedIn, Slack, and Discord. Keep key headlines slightly away from the far edges in case a preview container trims 5–10 pixels.',
      },
      {
        q: 'Should I export social media photos as PNG or JPG?',
        a: 'Export photographs as JPG at 80%–85% quality so files upload quickly and suffer less aggressive platform re-compression. Reserve PNG for logos, sharp UI screenshots, flat graphics with text, or assets needing transparency.',
      },
      {
        q: 'How do I prevent my YouTube banner or Facebook cover text from getting cropped on mobile?',
        a: 'Build your full canvas at the recommended dimensions (2560 × 1440 px for YouTube or 1702 × 630 px for Facebook), then place all essential text and logos inside the central safe zone (1235 × 338 px on YouTube; 640 × 312 px centered on Facebook).',
      },
      {
        q: 'Does resizing an image down hurt quality?',
        a: 'Resizing a large original photo cleanly down to the platform’s recommended pixel width (such as 4000 px down to 1080 px) improves sharpness by letting you control interpolation and compression quality before the social network resizes it automatically.',
      },
    ],
    conclusion: {
      heading: 'Conclusion & Quick Export Checklist',
      paragraphs: [
        'Matching each platform’s native aspect ratio, honoring central safe zones, and exporting at sensible JPG (80%–85%) or PNG settings keeps photos sharp across desktop monitors and mobile feeds alike.',
        'You can prepare every size right in your browser with ImageFitHub — local processing with before-and-after file size comparisons.',
      ],
      links: [
        { label: 'Resize & Export JPG/WEBP/PNG', to: '/tools/resize/' },
        { label: 'Social Media Image Resizer', to: '/tools/social-resize/' },
        { label: 'Compress Images', to: '/tools/compress/' },
        { label: 'Crop to Aspect Ratio', to: '/tools/crop/' },
      ],
    },
  },
  {
    slug: 'ai-image-enhancement-explained',
    title: 'How AI Image Enhancement Actually Works',
    excerpt:
      'A plain-language explainer of neural upscaling, denoising, and one-click photo enhancement.',
    date: '2026-05-08',
    readTime: '6 min read',
    category: 'AI',
    content: [
      'AI image enhancement is not magic — it is pattern recognition at scale. Modern models are trained on millions of image pairs (low-quality input, high-quality target), learning to hallucinate the missing detail that a traditional interpolation algorithm cannot.',
      'Upscaling works by taking a small image and generating plausible high-resolution content that would have produced it. Denoising strips out sensor grain by learning what natural textures look like. Face enhancement uses specialized models trained specifically on portrait data.',
      'The limitation is that AI enhancers invent detail rather than recover it. That is fine for casual photos but a problem for evidence, documents, or anything where accuracy matters more than aesthetics.',
      'For everyday use — reviving old family photos, upscaling stock images, cleaning up screenshots — AI enhancement is genuinely transformative. Just remember: the output looks real, but it is an educated guess.',
    ],
  },
  {
    slug: 'core-web-vitals-images',
    title: 'Fix Core Web Vitals in an Afternoon (Images Edition)',
    excerpt:
      'Practical steps to hit green LCP, CLS, and INP scores by fixing your image pipeline.',
    date: '2026-04-14',
    readTime: '7 min read',
    category: 'Performance',
    content: [
      'Core Web Vitals are Google headline performance metrics, and images touch all three. LCP (Largest Contentful Paint) is usually a hero image. CLS (Cumulative Layout Shift) happens when images load without reserved dimensions. INP (Interaction to Next Paint) suffers when the main thread is busy decoding oversized images.',
      'Fix LCP by preloading the hero image with link rel=preload, serving it as WEBP or AVIF, and making sure it is not lazy-loaded. The LCP element should be visible without waiting for JavaScript.',
      'Fix CLS by always specifying width and height attributes on img tags. This lets the browser reserve space before the image loads. For responsive images, use aspect-ratio in CSS.',
      'Fix INP by keeping image dimensions reasonable. An 8000×6000 photo takes hundreds of milliseconds just to decode, blocking user interaction. Resize to display dimensions before serving.',
    ],
  },
  {
    slug: 'photo-editing-tutorials-basics',
    title: 'Photo Editing Basics: The 5 Adjustments That Matter Most',
    excerpt:
      'Skip the 100-slider photo editors. These five adjustments handle 90% of real-world edits.',
    date: '2026-03-30',
    readTime: '6 min read',
    category: 'Tutorials',
    content: [
      'Professional photo editing looks intimidating, but 90% of everyday improvements come from five fundamental adjustments: exposure, contrast, white balance, saturation, and sharpening.',
      'Exposure controls overall brightness. Contrast pushes the light and dark areas apart. White balance corrects color casts from bad lighting. Saturation controls how vivid colors appear. Sharpening enhances edge detail.',
      'The order matters. Start with exposure and white balance to establish a neutral baseline. Then adjust contrast to add depth. Tune saturation last — most photos need less than you would expect. Sharpening is the final step, applied lightly.',
      'Master these five adjustments and you will produce professional-looking edits faster than someone fumbling through 47 sliders in a heavyweight editor.',
    ],
  },
];

export function getBlogPost(slug: string | undefined): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
