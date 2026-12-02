export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  content: string[];
}

export const BLOG_POSTS: BlogPost[] = [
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
    title: 'Social Media Image Sizes Cheatsheet (2026 Edition)',
    excerpt:
      'The definitive list of image dimensions for every major social platform, updated monthly.',
    date: '2026-05-22',
    readTime: '5 min read',
    category: 'Guides',
    content: [
      'Every social platform has its own dimensional preferences, and getting them wrong means your images get cropped, stretched, or compressed into a blurry mess. Here is the current cheatsheet.',
      'Instagram: 1080×1080 for square posts, 1080×1350 for portrait, 1080×1920 for Stories and Reels. Twitter/X: 1600×900 for in-feed images, 1500×500 for header banners. LinkedIn: 1200×627 for shared links, 1584×396 for personal cover photos.',
      'Facebook keeps evolving, but 1200×630 remains the safe bet for shared links, and 820×312 for page cover photos. TikTok and YouTube Shorts both favor 1080×1920 vertical. YouTube thumbnails: 1280×720.',
      'For maximum sharpness across retina and 4K displays, export at 2x the target size and let the platform downscale. And always use JPG or WEBP — PNG is overkill for photographic content and will slow uploads.',
    ],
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
