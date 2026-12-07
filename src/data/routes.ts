import { BLOG_POSTS, getBlogPost } from './blogPosts';
import { getImageTool, IMAGE_TOOLS } from './imageTools';
import { getPdfTool, PDF_TOOLS } from './pdfTools';
import {
  canonicalUrl,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  ogImageUrl,
  PageSeo,
  SITE_NAME,
  SITE_URL,
} from './seoConfig';

export interface SitemapEntry {
  path: string;
  url: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export function getAllIndexableRoutes(): SitemapEntry[] {
  const staticPages: Array<{
    path: string;
    changefreq: 'daily' | 'weekly' | 'monthly';
    priority: string;
  }> = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/tools/', changefreq: 'weekly', priority: '0.9' },
    { path: '/pdf/', changefreq: 'weekly', priority: '0.9' },
    { path: '/blog/', changefreq: 'weekly', priority: '0.7' },
    { path: '/about/', changefreq: 'monthly', priority: '0.5' },
    { path: '/contact/', changefreq: 'monthly', priority: '0.5' },
    { path: '/privacy/', changefreq: 'monthly', priority: '0.3' },
    { path: '/terms/', changefreq: 'monthly', priority: '0.3' },
  ];

  const imageRoutes: SitemapEntry[] = IMAGE_TOOLS.map((tool) => ({
    path: `/tools/${tool.slug}/`,
    url: canonicalUrl(`/tools/${tool.slug}/`),
    changefreq: 'weekly',
    priority: '0.8',
  }));

  const pdfRoutes: SitemapEntry[] = PDF_TOOLS.map((tool) => ({
    path: `/pdf/${tool.slug}/`,
    url: canonicalUrl(`/pdf/${tool.slug}/`),
    changefreq: 'weekly',
    priority: '0.8',
  }));

  const blogRoutes: SitemapEntry[] = BLOG_POSTS.map((post) => ({
    path: `/blog/${post.slug}/`,
    url: canonicalUrl(`/blog/${post.slug}/`),
    changefreq: 'monthly',
    priority: '0.6',
  }));

  return [
    ...staticPages.map((p) => ({ ...p, url: canonicalUrl(p.path) })),
    ...imageRoutes,
    ...pdfRoutes,
    ...blogRoutes,
  ];
}

export function generateSitemapXml(lastmod = new Date().toISOString().split('T')[0]): string {
  const entries = getAllIndexableRoutes();
  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${entry.url}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function getSeoForPath(pathname: string): PageSeo {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (clean === '/') {
    const homeOg = ogImageUrl('home.png');
    return {
      title: 'ImageFitHub – Free Online Image & PDF Tools',
      description:
        'Use free online image and PDF tools to resize, compress, convert, edit and manage your files. Simple browser-based tools with no signup required.',
      canonical: canonicalUrl('/'),
      ogType: 'website',
      ogImage: homeOg,
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'ImageFitHub – Free Online Image and PDF Tools',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: canonicalUrl('/'),
          description:
            `Free browser-based suite of ${IMAGE_TOOLS.length} image tools and ${PDF_TOOLS.length} PDF tools with no signup required.`,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: SITE_NAME,
          url: canonicalUrl('/'),
          logo: `${SITE_URL}/logo.png`,
        },
      ],
    };
  }

  if (clean === '/tools') {
    return {
      title: `All Free Online Image Tools (${IMAGE_TOOLS.length} Tools) | ImageFitHub`,
      description:
        `Browse ${IMAGE_TOOLS.length} free online image tools: resize, compress, convert JPG/PNG/WEBP, crop, remove background, upscale, watermark, blur, and more in your browser.`,
      canonical: canonicalUrl('/tools/'),
      ogType: 'website',
      ogImage: ogImageUrl('tools-index.png'),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'ImageFitHub Free Online Image Tools Directory',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'All Free Online Image Tools',
          url: canonicalUrl('/tools/'),
          description: `${IMAGE_TOOLS.length} free browser-based image editing, conversion, and enhancement tools.`,
        },
      ],
    };
  }

  if (clean.startsWith('/tools/')) {
    const slug = clean.slice('/tools/'.length);
    const tool = getImageTool(slug);
    if (!tool) {
      return {
        title: 'Image Tool Not Found — ImageFitHub',
        description: 'The requested image tool could not be found. Browse all free image tools on ImageFitHub.',
        canonical: canonicalUrl('/tools/'),
        ogImage: ogImageUrl('tools-index.png'),
        ogImageWidth: OG_IMAGE_WIDTH,
        ogImageHeight: OG_IMAGE_HEIGHT,
        robots: 'noindex, nofollow',
      };
    }
    const url = canonicalUrl(`/tools/${tool.slug}/`);
    return {
      title: tool.seoTitle,
      description: tool.seoDescription,
      canonical: url,
      ogType: 'website',
      ogImage: ogImageUrl(`tools-${tool.slug}.png`),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: `${tool.name} — Free Online Tool on ImageFitHub`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: `${tool.name} — ${SITE_NAME}`,
          url,
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'All',
          description: tool.seoDescription,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: tool.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'Image Tools', item: canonicalUrl('/tools/') },
            { '@type': 'ListItem', position: 3, name: tool.name, item: url },
          ],
        },
      ],
    };
  }

  if (clean === '/pdf') {
    return {
      title: 'Free Online PDF Tools — Edit, Merge, Split, Convert | ImageFitHub',
      description:
        `Browse ${PDF_TOOLS.length} free browser-based PDF tools: edit PDF, merge, split, remove pages, rotate, compress, watermark, add page numbers, JPG to PDF, PDF to JPG, and PDF to text.`,
      canonical: canonicalUrl('/pdf/'),
      ogType: 'website',
      ogImage: ogImageUrl('pdf-index.png'),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'ImageFitHub Free Online PDF Tools Directory',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Free Online PDF Tools',
          url: canonicalUrl('/pdf/'),
          description: `${PDF_TOOLS.length} free private PDF tools running directly in your browser.`,
        },
      ],
    };
  }

  if (clean.startsWith('/pdf/')) {
    const slug = clean.slice('/pdf/'.length);
    const tool = getPdfTool(slug);
    if (!tool) {
      return {
        title: 'PDF Tool Not Found — ImageFitHub',
        description: 'The requested PDF tool could not be found. Browse all free PDF tools on ImageFitHub.',
        canonical: canonicalUrl('/pdf/'),
        ogImage: ogImageUrl('pdf-index.png'),
        ogImageWidth: OG_IMAGE_WIDTH,
        ogImageHeight: OG_IMAGE_HEIGHT,
        robots: 'noindex, nofollow',
      };
    }
    const url = canonicalUrl(`/pdf/${tool.slug}/`);
    return {
      title: tool.seoTitle,
      description: tool.seoDescription,
      canonical: url,
      ogType: 'website',
      ogImage: ogImageUrl(`pdf-${tool.slug}.png`),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: `${tool.name} — Free Online PDF Tool on ImageFitHub`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: `${tool.name} — ${SITE_NAME}`,
          url,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          description: tool.seoDescription,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: tool.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'PDF Tools', item: canonicalUrl('/pdf/') },
            { '@type': 'ListItem', position: 3, name: tool.name, item: url },
          ],
        },
      ],
    };
  }

  if (clean === '/blog') {
    return {
      title: 'Blog — Image Optimization & Editing Guides | ImageFitHub',
      description:
        'Guides and tutorials on image optimization, social media image dimensions, compression, photo editing, and Core Web Vitals performance.',
      canonical: canonicalUrl('/blog/'),
      ogType: 'website',
      ogImage: ogImageUrl('blog-index.png'),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'ImageFitHub Blog — Image Optimization and Editing Guides',
    };
  }

  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length);
    const post = getBlogPost(slug);
    if (!post) {
      return {
        title: 'Post Not Found — ImageFitHub',
        description: 'The requested article could not be found on ImageFitHub.',
        canonical: canonicalUrl('/blog/'),
        ogImage: ogImageUrl('blog-index.png'),
        ogImageWidth: OG_IMAGE_WIDTH,
        ogImageHeight: OG_IMAGE_HEIGHT,
        robots: 'noindex, nofollow',
      };
    }
    const url = canonicalUrl(`/blog/${post.slug}/`);
    const ogImg = ogImageUrl(`blog-${post.slug}.png`);
    const schemas: Record<string, unknown>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        datePublished: post.date,
        description: post.excerpt,
        image: ogImg,
        mainEntityOfPage: url,
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: canonicalUrl('/'),
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}/logo.png`,
          },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl('/blog/') },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ];
    if (post.faqs?.length) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: post.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      });
    }
    return {
      title: `${post.title} — ImageFitHub`,
      description: post.excerpt,
      canonical: url,
      ogType: 'article',
      ogImage: ogImg,
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: post.title,
      jsonLd: schemas,
    };
  }

  if (clean === '/about') {
    return {
      title: 'About ImageFitHub — Free Online Image & PDF Platform',
      description:
        'ImageFitHub is an independently maintained online platform offering free, browser-based image and PDF tools with local file privacy and no signup.',
      canonical: canonicalUrl('/about/'),
      ogType: 'website',
      ogImage: ogImageUrl('about.png'),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'About ImageFitHub',
    };
  }

  if (clean === '/contact') {
    return {
      title: 'Contact — ImageFitHub',
      description:
        'Reach ImageFitHub to send feature requests, bug reports, or feedback about our browser-based image and PDF tools.',
      canonical: canonicalUrl('/contact/'),
      ogType: 'website',
      ogImage: ogImageUrl('contact.png'),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'Contact ImageFitHub',
    };
  }

  if (clean === '/privacy') {
    return {
      title: 'Privacy Policy — ImageFitHub',
      description:
        'How ImageFitHub handles files, local browser processing, analytics, cookies, and potential future advertising.',
      canonical: canonicalUrl('/privacy/'),
      ogType: 'website',
      ogImage: ogImageUrl('privacy.png'),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'Privacy Policy — ImageFitHub',
    };
  }

  if (clean === '/terms') {
    return {
      title: 'Terms of Service — ImageFitHub',
      description: 'Terms of service for ImageFitHub free online image and PDF tools.',
      canonical: canonicalUrl('/terms/'),
      ogType: 'website',
      ogImage: ogImageUrl('terms.png'),
      ogImageWidth: OG_IMAGE_WIDTH,
      ogImageHeight: OG_IMAGE_HEIGHT,
      ogImageAlt: 'Terms of Service — ImageFitHub',
    };
  }

  return {
    title: 'Page Not Found — ImageFitHub',
    description: 'The page you are looking for could not be found on ImageFitHub.',
    canonical: canonicalUrl('/'),
    ogImage: ogImageUrl('home.png'),
    ogImageWidth: OG_IMAGE_WIDTH,
    ogImageHeight: OG_IMAGE_HEIGHT,
    robots: 'noindex, nofollow',
  };
}
