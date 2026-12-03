import { BLOG_POSTS, getBlogPost } from './blogPosts';
import { getImageTool, IMAGE_TOOLS } from './imageTools';
import { getPdfTool, PDF_TOOLS } from './pdfTools';
import { canonicalUrl, DEFAULT_OG_IMAGE, PageSeo, SITE_NAME, SITE_URL } from './seoConfig';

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
    { path: '/tools', changefreq: 'weekly', priority: '0.9' },
    { path: '/pdf', changefreq: 'weekly', priority: '0.9' },
    { path: '/blog', changefreq: 'weekly', priority: '0.7' },
    { path: '/about', changefreq: 'monthly', priority: '0.5' },
    { path: '/contact', changefreq: 'monthly', priority: '0.5' },
    { path: '/privacy', changefreq: 'monthly', priority: '0.3' },
    { path: '/terms', changefreq: 'monthly', priority: '0.3' },
  ];

  const imageRoutes: SitemapEntry[] = IMAGE_TOOLS.map((tool) => ({
    path: `/tools/${tool.slug}`,
    url: canonicalUrl(`/tools/${tool.slug}`),
    changefreq: 'weekly',
    priority: '0.8',
  }));

  const pdfRoutes: SitemapEntry[] = PDF_TOOLS.map((tool) => ({
    path: `/pdf/${tool.slug}`,
    url: canonicalUrl(`/pdf/${tool.slug}`),
    changefreq: 'weekly',
    priority: '0.8',
  }));

  const blogRoutes: SitemapEntry[] = BLOG_POSTS.map((post) => ({
    path: `/blog/${post.slug}`,
    url: canonicalUrl(`/blog/${post.slug}`),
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
    return {
      title: 'ImageFitHub — Free Online Image & PDF Tools',
      description:
        'Every tool you need to work with images and PDFs in one place. Resize, compress, convert, crop, enhance images and merge, split, rotate PDFs — 100% free in your browser.',
      canonical: canonicalUrl('/'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: canonicalUrl('/'),
          description:
            `Free browser-based suite of 25 image tools and ${PDF_TOOLS.length} PDF tools with zero signup or server uploads.`,
        },
      ],
    };
  }

  if (clean === '/tools') {
    return {
      title: 'All Free Online Image Tools (25 Tools) | ImageFitHub',
      description:
        'Browse 25 free online image tools: resize, compress, convert JPG/PNG/WEBP, crop, remove background, upscale, watermark, blur, and more in your browser.',
      canonical: canonicalUrl('/tools'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'All Free Online Image Tools',
          url: canonicalUrl('/tools'),
          description: '25 free browser-based image editing, conversion, and AI tools.',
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
        canonical: canonicalUrl('/tools'),
        robots: 'noindex, nofollow',
      };
    }
    const url = canonicalUrl(`/tools/${tool.slug}`);
    return {
      title: tool.seoTitle,
      description: tool.seoDescription,
      canonical: url,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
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
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Image Tools', item: `${SITE_URL}/tools` },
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
      canonical: canonicalUrl('/pdf'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Free Online PDF Tools',
          url: canonicalUrl('/pdf'),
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
        canonical: canonicalUrl('/pdf'),
        robots: 'noindex, nofollow',
      };
    }
    const url = canonicalUrl(`/pdf/${tool.slug}`);
    return {
      title: tool.seoTitle,
      description: tool.seoDescription,
      canonical: url,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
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
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'PDF Tools', item: `${SITE_URL}/pdf` },
            { '@type': 'ListItem', position: 3, name: tool.name, item: url },
          ],
        },
      ],
    };
  }

  if (clean === '/blog') {
    return {
      title: 'Blog — Image Optimization & AI Guides | ImageFitHub',
      description:
        'Guides, tutorials, and deep-dives on image optimization, AI enhancement, social media sizes, and Core Web Vitals performance.',
      canonical: canonicalUrl('/blog'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (clean.startsWith('/blog/')) {
    const slug = clean.slice('/blog/'.length);
    const post = getBlogPost(slug);
    if (!post) {
      return {
        title: 'Post Not Found — ImageFitHub',
        description: 'The requested article could not be found on ImageFitHub.',
        canonical: canonicalUrl('/blog'),
        robots: 'noindex, nofollow',
      };
    }
    const url = canonicalUrl(`/blog/${post.slug}`);
    return {
      title: `${post.title} — ImageFitHub`,
      description: post.excerpt,
      canonical: url,
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          datePublished: post.date,
          description: post.excerpt,
          mainEntityOfPage: url,
        },
      ],
    };
  }

  if (clean === '/about') {
    return {
      title: 'About — ImageFitHub',
      description:
        'ImageFitHub is a free suite of browser-based image and PDF tools built for creators, designers, and everyday users. Learn about our privacy-first mission.',
      canonical: canonicalUrl('/about'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (clean === '/contact') {
    return {
      title: 'Contact — ImageFitHub',
      description:
        'Get in touch with the ImageFitHub team. Feature requests, bug reports, partnerships, and press inquiries welcome.',
      canonical: canonicalUrl('/contact'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (clean === '/privacy') {
    return {
      title: 'Privacy Policy — ImageFitHub',
      description:
        'How ImageFitHub handles your data: client-side browser processing, no accounts, and privacy-first file handling.',
      canonical: canonicalUrl('/privacy'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (clean === '/terms') {
    return {
      title: 'Terms of Service — ImageFitHub',
      description: 'Terms of service for ImageFitHub free online image and PDF tools.',
      canonical: canonicalUrl('/terms'),
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  return {
    title: 'Page Not Found — ImageFitHub',
    description: 'The page you are looking for could not be found on ImageFitHub.',
    canonical: canonicalUrl('/'),
    robots: 'noindex, nofollow',
  };
}
