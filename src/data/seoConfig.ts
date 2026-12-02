export const SITE_URL = 'https://imagefithub.com';
export const SITE_NAME = 'ImageFitHub';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.png`;

export interface PageSeo {
  title: string;
  description: string;
  canonical: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  robots?: string;
  jsonLd?: Record<string, unknown>[];
}

export function canonicalUrl(pathname: string): string {
  if (!pathname || pathname === '/') {
    return `${SITE_URL}/`;
  }
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const trimmed = normalized.length > 1 ? normalized.replace(/\/+$/, '') : normalized;
  return `${SITE_URL}${trimmed}`;
}
