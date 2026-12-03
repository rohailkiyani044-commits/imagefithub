import {
  createElement,
  lazy,
  type ComponentType,
  type ReactElement,
} from 'react';

type PreloadablePage = (() => ReactElement) & {
  preload: () => Promise<{ default: ComponentType<Record<string, never>> }>;
};

function lazyWithPreload(
  factory: () => Promise<{ default: ComponentType<Record<string, never>> }>
): PreloadablePage {
  let Loaded: ComponentType<Record<string, never>> | null = null;
  let pending: Promise<{ default: ComponentType<Record<string, never>> }> | null = null;

  const preload = () => {
    if (!pending) {
      pending = factory().then((mod) => {
        Loaded = mod.default;
        return mod;
      });
    }
    return pending;
  };

  const Lazy = lazy(preload);

  function Preloadable(): ReactElement {
    if (Loaded) {
      return createElement(Loaded);
    }
    return createElement(Lazy);
  }

  Preloadable.preload = preload;
  return Preloadable;
}

export const HomePageLazy = lazyWithPreload(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);

export const ToolsIndexPageLazy = lazyWithPreload(() =>
  import('./pages/ToolsIndexPage').then((m) => ({ default: m.ToolsIndexPage }))
);

export const ImageToolPageLazy = lazyWithPreload(() =>
  import('./pages/ImageToolPage').then((m) => ({ default: m.ImageToolPage }))
);

export const PdfIndexPageLazy = lazyWithPreload(() =>
  import('./pages/PdfIndexPage').then((m) => ({ default: m.PdfIndexPage }))
);

export const PdfToolPageLazy = lazyWithPreload(() =>
  import('./pages/PdfToolPage').then((m) => ({ default: m.PdfToolPage }))
);

export const BlogIndexPageLazy = lazyWithPreload(() =>
  import('./pages/BlogIndexPage').then((m) => ({ default: m.BlogIndexPage }))
);

export const BlogPostPageLazy = lazyWithPreload(() =>
  import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage }))
);

export const AboutPageLazy = lazyWithPreload(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.AboutPage }))
);

export const ContactPageLazy = lazyWithPreload(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.ContactPage }))
);

export const PrivacyPageLazy = lazyWithPreload(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.PrivacyPage }))
);

export const TermsPageLazy = lazyWithPreload(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.TermsPage }))
);

export const NotFoundPageLazy = lazyWithPreload(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.NotFoundPage }))
);

export function preloadRouteForPath(pathname: string): Promise<unknown> {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (clean === '/') return HomePageLazy.preload();
  if (clean === '/tools') return ToolsIndexPageLazy.preload();
  if (clean.startsWith('/tools/')) return ImageToolPageLazy.preload();
  if (clean === '/pdf') return PdfIndexPageLazy.preload();
  if (clean.startsWith('/pdf/')) return PdfToolPageLazy.preload();
  if (clean === '/blog') return BlogIndexPageLazy.preload();
  if (clean.startsWith('/blog/')) return BlogPostPageLazy.preload();
  if (clean === '/about') return AboutPageLazy.preload();
  if (clean === '/contact') return ContactPageLazy.preload();
  if (clean === '/privacy') return PrivacyPageLazy.preload();
  if (clean === '/terms') return TermsPageLazy.preload();
  return NotFoundPageLazy.preload();
}
