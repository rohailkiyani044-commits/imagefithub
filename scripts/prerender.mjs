import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const serverDir = path.join(distDir, 'server');

function injectHtml(template, headHtml, appHtml) {
  const withHead = template.replace(
    /<!--app-head-start-->[\s\S]*?<!--app-head-end-->/,
    headHtml
  );
  return withHead.replace('<!--app-html-->', appHtml);
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = await fs.readFile(templatePath, 'utf8');

  const serverEntryUrl = pathToFileURL(
    path.join(serverDir, 'entry-server.js')
  ).href;
  const { render, getAllIndexableRoutes, generateSitemapXml } = await import(
    serverEntryUrl
  );

  // Preserve SPA fallback template before overwriting dist/index.html
  const notFoundRendered = render('/404');
  const notFoundHtml = injectHtml(
    template,
    notFoundRendered.headHtml,
    notFoundRendered.appHtml
  );
  await fs.writeFile(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

  const routes = getAllIndexableRoutes();
  for (const entry of routes) {
    const { appHtml, headHtml } = render(entry.path);
    const html = injectHtml(template, headHtml, appHtml);

    const outPath =
      entry.path === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, entry.path.slice(1), 'index.html');

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, html, 'utf8');
  }

  const sitemapXml = generateSitemapXml();
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(path.join(rootDir, 'public', 'sitemap.xml'), sitemapXml, 'utf8');

  // Remove temporary SSR build artifacts so dist/ contains clean static output
  await fs.rm(serverDir, { recursive: true, force: true });

  console.log(
    `Prerendered ${routes.length} routes and generated sitemap.xml in dist/`
  );
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
