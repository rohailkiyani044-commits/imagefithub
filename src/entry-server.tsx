import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppServer } from './AppServer';
import { renderSeoHeadTags } from './components/SeoHead';
import {
  generateSitemapXml,
  getAllIndexableRoutes,
  getSeoForPath,
} from './data/routes';

export function render(url: string) {
  const pathname = url.split('?')[0] || '/';
  const seo = getSeoForPath(pathname);
  const headHtml = renderSeoHeadTags(seo);
  const appHtml = renderToString(
    <StrictMode>
      <StaticRouter location={pathname}>
        <AppServer />
      </StaticRouter>
    </StrictMode>
  );

  return { appHtml, headHtml, seo };
}

export { generateSitemapXml, getAllIndexableRoutes, getSeoForPath };
