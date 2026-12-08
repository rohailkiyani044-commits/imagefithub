import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLParser, XMLValidator } from 'fast-xml-parser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const CANONICAL_ORIGIN = 'https://imagefithub.com';
const VALID_CHANGEFREQ = new Set([
  'always',
  'hourly',
  'daily',
  'weekly',
  'monthly',
  'yearly',
  'never',
]);
const ALLOWED_URL_CHILDREN = new Set(['loc', 'lastmod', 'changefreq', 'priority']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/;

function fail(errors) {
  console.error('SEO validation failed:');
  for (const err of errors) {
    console.error(` - ${err}`);
  }
  process.exit(1);
}

function extractMeta(html, attr, key) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re1 = new RegExp(
    `<meta[^>]*${attr}=["']${escapedKey}["'][^>]*content=["']([^"']*)["']`,
    'i'
  );
  const re2 = new RegExp(
    `<meta[^>]*content=["']([^"']*)["'][^>]*${attr}=["']${escapedKey}["']`,
    'i'
  );
  return html.match(re1)?.[1] ?? html.match(re2)?.[1] ?? null;
}

const ASSET_EXT_RE = /\.(png|jpe?g|webp|svg|ico|xml|txt|css|js|woff2?)$/i;

function collectInternalJsonLdUrls(value, out = []) {
  if (typeof value === 'string') {
    if (value.startsWith(CANONICAL_ORIGIN)) {
      out.push(value);
    }
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectInternalJsonLdUrls(item, out);
    }
    return out;
  }
  if (value && typeof value === 'object') {
    for (const val of Object.values(value)) {
      collectInternalJsonLdUrls(val, out);
    }
  }
  return out;
}

async function main() {
  const errors = [];

  // 1. Read and validate dist/sitemap.xml
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  const xml = await fs.readFile(sitemapPath, 'utf8');

  const xmlValid = XMLValidator.validate(xml, {
    allowBooleanAttributes: false,
  });
  if (xmlValid !== true) {
    fail([
      `XML syntax error in dist/sitemap.xml (line ${xmlValid.err?.line ?? '?'}): ${xmlValid.err?.msg ?? 'invalid XML'}`,
    ]);
  }

  const orderedParser = new XMLParser({
    ignoreAttributes: false,
    preserveOrder: true,
    trimValues: true,
  });
  const orderedTree = orderedParser.parse(xml);
  const urlsetNode = Array.isArray(orderedTree)
    ? orderedTree.find((node) => 'urlset' in node)
    : null;

  if (!urlsetNode) {
    fail(['Root <urlset> element missing in dist/sitemap.xml']);
  }

  const xmlns = urlsetNode[':@']?.['@_xmlns'];
  if (xmlns !== 'http://www.sitemaps.org/schemas/sitemap/0.9') {
    errors.push(
      `Invalid <urlset> xmlns "${xmlns ?? ''}", expected "http://www.sitemaps.org/schemas/sitemap/0.9"`
    );
  }

  const urlNodes = Array.isArray(urlsetNode.urlset) ? urlsetNode.urlset : [];
  const seenUrls = new Set();
  const seenPaths = new Set();
  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const seenOgImages = new Map();
  const duplicateUrls = [];
  let changefreqCount = 0;
  let duplicateChangefreqEntries = 0;
  let invalidElementsCount = 0;
  const pageHtmlEntries = [];

  for (let i = 0; i < urlNodes.length; i++) {
    const node = urlNodes[i];
    if (!('url' in node)) {
      const unexpectedKey = Object.keys(node).find((k) => k !== ':@' && k !== '#text');
      if (unexpectedKey) {
        invalidElementsCount++;
        errors.push(`Unexpected element <${unexpectedKey}> inside <urlset> at index ${i}`);
      }
      continue;
    }

    const children = Array.isArray(node.url) ? node.url : [];
    const counts = new Map();
    const values = new Map();

    for (const child of children) {
      const tag = Object.keys(child).find((k) => k !== ':@' && k !== '#text');
      if (!tag) continue;
      if (!ALLOWED_URL_CHILDREN.has(tag)) {
        invalidElementsCount++;
        errors.push(`Invalid <url> child element <${tag}> at entry #${i + 1}`);
        continue;
      }
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
      const textNode = Array.isArray(child[tag])
        ? child[tag].find((c) => '#text' in c)
        : null;
      const textVal = textNode ? String(textNode['#text']).trim() : '';
      values.set(tag, textVal);
    }

    if ((counts.get('loc') ?? 0) !== 1) {
      errors.push(`Entry #${i + 1} has ${counts.get('loc') ?? 0} <loc> elements (expected 1)`);
      continue;
    }
    if ((counts.get('changefreq') ?? 0) > 1) {
      duplicateChangefreqEntries++;
      errors.push(`Entry #${i + 1} (${values.get('loc')}) has duplicate <changefreq> tags`);
    }
    if ((counts.get('lastmod') ?? 0) > 1) {
      errors.push(`Entry #${i + 1} (${values.get('loc')}) has duplicate <lastmod> tags`);
    }
    if ((counts.get('priority') ?? 0) > 1) {
      errors.push(`Entry #${i + 1} (${values.get('loc')}) has duplicate <priority> tags`);
    }

    const loc = values.get('loc') ?? '';
    if (!loc.startsWith(`${CANONICAL_ORIGIN}/`)) {
      errors.push(`Non-canonical <loc> URL: ${loc}`);
      continue;
    }
    if (loc.length > 2048) {
      errors.push(`<loc> URL exceeds 2048 characters: ${loc}`);
    }
    const parsedUrl = new URL(loc);
    if (parsedUrl.search || parsedUrl.hash) {
      errors.push(`<loc> must not contain query or hash: ${loc}`);
    }
    if (!parsedUrl.pathname.endsWith('/')) {
      errors.push(`<loc> missing required trailing slash: ${loc}`);
    }
    if (/\/\//.test(parsedUrl.pathname)) {
      errors.push(`<loc> contains duplicate slashes: ${loc}`);
    }
    if (parsedUrl.pathname === '/404' || parsedUrl.pathname === '/404/') {
      errors.push(`404 URL must not be in sitemap: ${loc}`);
    }

    if (seenUrls.has(loc)) {
      duplicateUrls.push(loc);
    }
    seenUrls.add(loc);
    seenPaths.add(parsedUrl.pathname);

    const lastmod = values.get('lastmod');
    if (lastmod !== undefined && !ISO_DATE_RE.test(lastmod)) {
      errors.push(`Invalid <lastmod> date "${lastmod}" for ${loc}`);
    }

    const changefreq = values.get('changefreq');
    if (changefreq !== undefined) {
      changefreqCount++;
      if (!VALID_CHANGEFREQ.has(changefreq)) {
        errors.push(`Invalid <changefreq> "${changefreq}" for ${loc}`);
      }
    }

    const priority = values.get('priority');
    if (priority !== undefined) {
      const pNum = Number(priority);
      if (Number.isNaN(pNum) || pNum < 0 || pNum > 1) {
        errors.push(`Invalid <priority> "${priority}" for ${loc}`);
      }
    }

    // Verify corresponding prerendered HTML exists and is canonical & indexable
    const htmlPath =
      parsedUrl.pathname === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, parsedUrl.pathname.slice(1), 'index.html');

    try {
      const html = await fs.readFile(htmlPath, 'utf8');
      pageHtmlEntries.push({ loc, pathname: parsedUrl.pathname, html });

      if (/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) {
        errors.push(`Sitemap URL ${loc} points to a noindex page (${htmlPath})`);
      }
      if (!new RegExp(`<link[^>]*rel=["']canonical["'][^>]*href=["']${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`, 'i').test(html)) {
        errors.push(`Prerendered HTML canonical mismatch for ${loc}`);
      }

      const h1Matches = html.match(/<h1[\s>]/gi) ?? [];
      if (h1Matches.length !== 1) {
        errors.push(`Expected exactly 1 <h1> in ${loc}, found ${h1Matches.length}`);
      }

      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : '';
      if (!title) {
        errors.push(`Missing <title> on ${loc}`);
      } else if (seenTitles.has(title)) {
        errors.push(`Duplicate <title> "${title}" on ${loc} and ${seenTitles.get(title)}`);
      } else {
        seenTitles.set(title, loc);
      }

      const desc = extractMeta(html, 'name', 'description')?.trim() ?? '';
      if (!desc) {
        errors.push(`Missing meta description on ${loc}`);
      } else if (seenDescriptions.has(desc)) {
        errors.push(`Duplicate meta description on ${loc} and ${seenDescriptions.get(desc)}`);
      } else {
        seenDescriptions.set(desc, loc);
      }

      const ogUrl = extractMeta(html, 'property', 'og:url');
      if (!ogUrl) {
        errors.push(`Missing og:url on ${loc}`);
      } else {
        if (ogUrl !== loc) {
          errors.push(`og:url mismatch on ${loc}: got "${ogUrl}"`);
        }
        const parsedOgUrl = new URL(ogUrl);
        if (!parsedOgUrl.pathname.endsWith('/') || /\/\//.test(parsedOgUrl.pathname)) {
          errors.push(`og:url does not have valid trailing-slash path on ${loc}: "${ogUrl}"`);
        }
      }

      const ogImage = extractMeta(html, 'property', 'og:image');
      const ogWidth = extractMeta(html, 'property', 'og:image:width');
      const ogHeight = extractMeta(html, 'property', 'og:image:height');
      const twitterImg = extractMeta(html, 'name', 'twitter:image');

      if (!ogImage || !ogImage.startsWith(`${CANONICAL_ORIGIN}/og/`)) {
        errors.push(`Missing or non-unique og:image on ${loc}: "${ogImage ?? ''}"`);
      } else {
        if (seenOgImages.has(ogImage)) {
          errors.push(`Shared duplicate og:image "${ogImage}" between ${loc} and ${seenOgImages.get(ogImage)}`);
        } else {
          seenOgImages.set(ogImage, loc);
        }
        const ogRelPath = new URL(ogImage).pathname.slice(1);
        try {
          await fs.access(path.join(distDir, ogRelPath));
        } catch {
          errors.push(`Referenced og:image missing from dist/: ${ogRelPath} (${loc})`);
        }
      }

      if (ogWidth !== '1200' || ogHeight !== '630') {
        errors.push(`Expected 1200x630 og:image dimensions on ${loc}, got ${ogWidth}x${ogHeight}`);
      }
      if (twitterImg !== ogImage) {
        errors.push(`twitter:image mismatch on ${loc}`);
      }

      // Validate JSON-LD blocks
      const jsonLdMatches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
      for (const m of jsonLdMatches) {
        try {
          const parsed = JSON.parse(m[1]);
          if ('aggregateRating' in parsed || 'review' in parsed) {
            errors.push(`Disallowed aggregateRating/review schema found on ${loc}`);
          }
          const internalUrls = collectInternalJsonLdUrls(parsed);
          for (const jsonUrl of internalUrls) {
            const parsedJsonUrl = new URL(jsonUrl);
            if (ASSET_EXT_RE.test(parsedJsonUrl.pathname)) {
              continue;
            }
            if (!parsedJsonUrl.pathname.endsWith('/')) {
              errors.push(`JSON-LD internal URL missing trailing slash on ${loc}: "${jsonUrl}"`);
            }
            if (/\/\//.test(parsedJsonUrl.pathname)) {
              errors.push(`JSON-LD internal URL contains duplicate slashes on ${loc}: "${jsonUrl}"`);
            }
            if (!seenUrls.has(jsonUrl)) {
              errors.push(`JSON-LD internal URL does not match any canonical sitemap URL on ${loc}: "${jsonUrl}"`);
            }
          }
        } catch (err) {
          errors.push(`Invalid JSON-LD on ${loc}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
      // Verify required favicon links exist in prerendered HTML
      for (const faviconHref of [
        '/favicon-48x48.png',
        '/favicon-192x192.png',
        '/favicon.ico',
        '/apple-touch-icon.png',
      ]) {
        if (!html.includes(`href="${faviconHref}"`)) {
          errors.push(`Missing favicon link "${faviconHref}" in ${loc}`);
        }
      }
    } catch {
      errors.push(`Missing prerendered HTML file for sitemap URL ${loc} (${htmlPath})`);
    }
  }

  for (const faviconFile of [
    'favicon-48x48.png',
    'favicon-192x192.png',
    'favicon.ico',
    'apple-touch-icon.png',
  ]) {
    try {
      await fs.access(path.join(distDir, faviconFile));
    } catch {
      errors.push(`Missing favicon file in dist/: ${faviconFile}`);
    }
  }

  // Check all internal links in prerendered HTML resolve cleanly and use trailing slashes
  for (const { loc, html } of pageHtmlEntries) {
    const hrefMatches = [...html.matchAll(/href=["'](\/[^"'#?]*)(?:#[^"']*)?["']/g)];
    for (const m of hrefMatches) {
      const target = m[1];
      if (
        target.startsWith('/assets/') ||
        target.startsWith('/og/') ||
        target === '/favicon.png' ||
        target === '/favicon-48x48.png' ||
        target === '/favicon-192x192.png' ||
        target === '/favicon.ico' ||
        target === '/apple-touch-icon.png' ||
        target === '/logo.png'
      ) {
        continue;
      }
      if (!target.endsWith('/')) {
        errors.push(`Internal link "${target}" missing trailing slash in ${loc}`);
      }
      if (/\/\//.test(target)) {
        errors.push(`Internal link "${target}" contains duplicate slashes in ${loc}`);
      }
      if (!seenPaths.has(target)) {
        errors.push(`Broken internal link "${target}" found in ${loc}`);
      }
    }
  }

  if (duplicateUrls.length > 0) {
    errors.push(`Duplicate URLs in sitemap.xml: ${duplicateUrls.join(', ')}`);
  }

  // Verify 404.html is marked noindex and excluded from sitemap
  const notFoundPath = path.join(distDir, '404.html');
  try {
    const notFoundHtml = await fs.readFile(notFoundPath, 'utf8');
    if (!/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(notFoundHtml)) {
      errors.push('dist/404.html must include a noindex robots meta tag');
    }
  } catch {
    errors.push('Missing dist/404.html');
  }

  // 2. Validate dist/robots.txt
  const robotsPath = path.join(distDir, 'robots.txt');
  const robotsTxt = await fs.readFile(robotsPath, 'utf8');
  const lines = robotsTxt
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  const hasUserAgent = lines.some((l) => /^User-agent:\s*\*$/i.test(l));
  const hasAllowRoot = lines.some((l) => /^Allow:\s*\/$/i.test(l));
  const sitemapLines = lines.filter((l) => /^Sitemap:/i.test(l));

  if (!hasUserAgent) errors.push('robots.txt missing "User-agent: *"');
  if (!hasAllowRoot) errors.push('robots.txt missing "Allow: /"');
  if (sitemapLines.length !== 1) {
    errors.push(`robots.txt must contain exactly 1 Sitemap directive (found ${sitemapLines.length})`);
  } else if (sitemapLines[0] !== `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`) {
    errors.push(
      `robots.txt Sitemap mismatch: "${sitemapLines[0]}" (expected "Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml")`
    );
  }

  if (errors.length > 0) {
    fail(errors);
  }

  console.log(
    JSON.stringify(
      {
        xmlWellFormed: true,
        xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9',
        totalUrls: seenUrls.size,
        duplicateUrls: duplicateUrls.length,
        uniqueTitles: seenTitles.size,
        uniqueDescriptions: seenDescriptions.size,
        uniqueOgImages: seenOgImages.size,
        allOgImagesExistInDist: true,
        allPagesSingleH1: true,
        brokenInternalLinks: 0,
        changefreqCount,
        duplicateChangefreqEntries,
        invalidElementsCount,
        allUrlsAbsoluteCanonical: true,
        allUrlsMatchPrerenderedHtml: true,
        allSitemapLocsTrailingSlash: true,
        allCanonicalsTrailingSlash: true,
        allOgUrlsMatchAndTrailingSlash: true,
        allInternalJsonLdTrailingSlash: true,
        allInternalLinksTrailingSlash: true,
        noDuplicateSlashes: true,
        noindexOr404InSitemap: false,
        robotsValid: true,
        robotsSitemap: `${CANONICAL_ORIGIN}/sitemap.xml`,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
