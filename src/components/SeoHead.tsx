import { useEffect } from 'react';
import {
  DEFAULT_OG_IMAGE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  PageSeo,
  SITE_NAME,
} from '../data/seoConfig';

function upsertMeta(attr: 'name' | 'property', key: string, content: string | undefined) {
  const existing = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    existing?.remove();
    return;
  }
  const el = existing ?? document.createElement('meta');
  el.setAttribute(attr, key);
  el.setAttribute('content', content);
  if (!existing) {
    document.head.appendChild(el);
  }
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(schemas: Record<string, unknown>[] | undefined) {
  document.head
    .querySelectorAll('script[data-ifh-seo="jsonld"]')
    .forEach((node) => node.remove());

  if (!schemas?.length) return;

  for (const schema of schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-ifh-seo', 'jsonld');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

export function SeoHead({ seo }: { seo: PageSeo }) {
  useEffect(() => {
    document.title = seo.title;
    const ogImage = seo.ogImage ?? DEFAULT_OG_IMAGE;
    const ogWidth = String(seo.ogImageWidth ?? OG_IMAGE_WIDTH);
    const ogHeight = String(seo.ogImageHeight ?? OG_IMAGE_HEIGHT);
    const ogAlt = seo.ogImageAlt ?? seo.title;

    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:type', seo.ogType ?? 'website');
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:url', seo.canonical);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:image:width', ogWidth);
    upsertMeta('property', 'og:image:height', ogHeight);
    upsertMeta('property', 'og:image:alt', ogAlt);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', ogImage);
    upsertMeta('name', 'twitter:image:alt', ogAlt);
    upsertCanonical(seo.canonical);
    upsertJsonLd(seo.jsonLd);
  }, [seo]);

  return null;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderSeoHeadTags(seo: PageSeo): string {
  const ogImage = seo.ogImage ?? DEFAULT_OG_IMAGE;
  const ogWidth = String(seo.ogImageWidth ?? OG_IMAGE_WIDTH);
  const ogHeight = String(seo.ogImageHeight ?? OG_IMAGE_HEIGHT);
  const ogAlt = seo.ogImageAlt ?? seo.title;

  const tags: string[] = [
    `<title>${escapeHtmlAttr(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
    seo.robots
      ? `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`
      : '',
    `<link rel="canonical" href="${escapeHtmlAttr(seo.canonical)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType ?? 'website')}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(seo.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`,
    `<meta property="og:image:width" content="${escapeHtmlAttr(ogWidth)}" />`,
    `<meta property="og:image:height" content="${escapeHtmlAttr(ogHeight)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(ogAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(ogAlt)}" />`,
  ].filter(Boolean);

  if (seo.jsonLd?.length) {
    for (const schema of seo.jsonLd) {
      tags.push(
        `<script type="application/ld+json" data-ifh-seo="jsonld">${JSON.stringify(schema)}</script>`
      );
    }
  }

  return tags.join('\n    ');
}
