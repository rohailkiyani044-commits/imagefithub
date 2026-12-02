import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function injectHtml(template, headHtml, appHtml) {
  const withHead = template.replace(
    /<!--app-head-start-->[\s\S]*?<!--app-head-end-->/,
    headHtml
  );
  return withHead.replace('<!--app-html-->', appHtml);
}

async function startServer() {
  const app = express();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.get('/sitemap.xml', async (_req, res, next) => {
      try {
        const { generateSitemapXml } = await vite.ssrLoadModule('/src/data/routes.ts');
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.send(generateSitemapXml());
      } catch (err) {
        next(err);
      }
    });

    app.get('/robots.txt', async (_req, res) => {
      const content = await fs.readFile(
        path.join(__dirname, 'public', 'robots.txt'),
        'utf8'
      );
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(content);
    });

    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const rawTemplate = await fs.readFile(
          path.join(__dirname, 'index.html'),
          'utf8'
        );
        const template = await vite.transformIndexHtml(url, rawTemplate);
        const { render } = await vite.ssrLoadModule('/src/entry-server.tsx');
        const { appHtml, headHtml, seo } = render(url);
        const html = injectHtml(template, headHtml, appHtml);
        const statusCode = seo.robots?.includes('noindex') ? 404 : 200;
        res.status(statusCode).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err);
        next(err);
      }
    });
  } else {
    const distDir = path.join(__dirname, 'dist');

    app.get('/sitemap.xml', async (_req, res) => {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.sendFile(path.join(distDir, 'sitemap.xml'));
    });

    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.mjs') || filePath.endsWith('.js')) {
            res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          } else if (filePath.endsWith('.css')) {
            res.setHeader('Content-Type', 'text/css; charset=utf-8');
          } else if (filePath.endsWith('.wasm')) {
            res.setHeader('Content-Type', 'application/wasm');
          }
        },
      })
    );

    app.get('*', async (req, res) => {
      const cleanPath = req.path === '/' ? '' : req.path.replace(/^\/+|\/+$/g, '');
      const candidate = cleanPath
        ? path.join(distDir, cleanPath, 'index.html')
        : path.join(distDir, 'index.html');

      try {
        await fs.access(candidate);
        res.status(200).sendFile(candidate);
      } catch {
        const fallback404 = path.join(distDir, '404.html');
        try {
          await fs.access(fallback404);
          res.status(404).sendFile(fallback404);
        } catch {
          res.status(200).sendFile(path.join(distDir, 'index.html'));
        }
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ImageFitHub server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
