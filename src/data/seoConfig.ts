export const SITE_URL = 'https://imagefithub.com';
export const SITE_NAME = 'ImageFitHub';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/home.png`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export interface PageSeo {
  title: string;
  description: string;
  canonical: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageAlt?: string;
  robots?: string;
  jsonLd?: Record<string, unknown>[];
}

export function ogImageUrl(filename: string): string {
  const clean = filename.replace(/^\/+/, '');
  return `${SITE_URL}/og/${clean}`;
}

export function trailingSlashPath(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/';
  }
  const collapsed = pathname.replace(/\/+/g, '/').replace(/^\/+|\/+$/g, '');
  return collapsed ? `/${collapsed}/` : '/';
}

export function canonicalUrl(pathname: string): string {
  const pathWithSlash = trailingSlashPath(pathname);
  return pathWithSlash === '/' ? `${SITE_URL}/` : `${SITE_URL}${pathWithSlash}`;
}
