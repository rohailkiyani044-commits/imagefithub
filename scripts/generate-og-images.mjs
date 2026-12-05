import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'public', 'og');
const logoPath = path.join(rootDir, 'public', 'logo.png');

const BOLD_FONT = 'Liberation-Sans-Bold';
const REG_FONT = 'Liberation-Sans';
const MONO_FONT = 'JetBrains-Mono-Bold';

async function loadDataLists() {
  const imageTs = await fs.readFile(path.join(rootDir, 'src', 'data', 'imageTools.ts'), 'utf8');
  const pdfTs = await fs.readFile(path.join(rootDir, 'src', 'data', 'pdfTools.ts'), 'utf8');
  const blogTs = await fs.readFile(path.join(rootDir, 'src', 'data', 'blogPosts.ts'), 'utf8');

  const extractTools = (src, prefix) => {
    const items = [];
    const blockRe = /\{\s*slug:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?tagline:\s*'([^']+)'[\s\S]*?category:\s*'([^']+)'/g;
    for (const m of src.matchAll(blockRe)) {
      items.push({
        file: `${prefix}-${m[1]}.png`,
        route: `/${prefix === 'tools' ? 'tools' : 'pdf'}/${m[1]}`,
        badge: `${prefix === 'tools' ? 'IMAGE TOOL' : 'PDF TOOL'} · ${m[4].toUpperCase()}`,
        title: m[2],
        subtitle: m[3],
        accent: prefix === 'pdf' ? '#DC2626' : '#E5322D',
      });
    }
    return items;
  };

  const extractBlogs = (src) => {
    const items = [];
    const blockRe = /\{\s*slug:\s*'([^']+)'[\s\S]*?title:\s*'([^']+)'[\s\S]*?excerpt:\s*\n?\s*'([^']+)'[\s\S]*?category:\s*'([^']+)'/g;
    for (const m of src.matchAll(blockRe)) {
      items.push({
        file: `blog-${m[1]}.png`,
        route: `/blog/${m[1]}`,
        badge: `GUIDE · ${m[4].toUpperCase()}`,
        title: m[2],
        subtitle: m[3],
        accent: '#0F172A',
      });
    }
    return items;
  };

  return {
    imageItems: extractTools(imageTs, 'tools'),
    pdfItems: extractTools(pdfTs, 'pdf'),
    blogItems: extractBlogs(blogTs),
  };
}

function escapeDrawText(str) {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/'/g, '\u2019')
    .replace(/%/g, '%%');
}

function wrapLines(text, maxChars, maxLines) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        // pack remaining if short, else truncate cleanly on last line
        continue;
      }
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    const last = trimmed[maxLines - 1];
    trimmed[maxLines - 1] = last.length > maxChars - 1 ? `${last.slice(0, maxChars - 1).trimEnd()}…` : `${last}…`;
    return trimmed;
  }
  if (lines[maxLines - 1] && lines[maxLines - 1].length > maxChars) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxChars - 1).trimEnd()}…`;
  }
  return lines;
}

async function renderCard(card) {
  const outputPath = path.join(outDir, card.file);
  const titleSize = card.title.length > 68 ? 40 : card.title.length > 48 ? 46 : card.title.length > 30 ? 54 : 60;
  const titleMaxChars = card.title.length > 68 ? 44 : card.title.length > 48 ? 38 : card.title.length > 30 ? 32 : 26;
  const titleLines = wrapLines(card.title, titleMaxChars, 3);
  const subLines = wrapLines(card.subtitle, 64, 2);

  const badgeText = escapeDrawText(card.badge);
  const routeText = escapeDrawText(`imagefithub.com${card.route}`);

  // Under -gravity NorthWest, annotate y is top of text box.
  const badgeY = 165;
  const titleStartY = titleLines.length >= 3 ? 216 : 228;
  const titleLineHeight = titleSize + 12;
  const subStartY = titleStartY + titleLines.length * titleLineHeight + 18;
  const subLineHeight = 34;

  const badgeWidth = Math.max(150, Math.min(540, Math.round(card.badge.length * 9.2 + 38)));

  const drawCommands = [
    // Subtle corner geometric accents (clean studio card look)
    `fill #F4F4F5 roundrectangle 36,36 1164,594 28,28`,
    `fill #FFFFFF stroke #E4E4E7 stroke-width 2 roundrectangle 44,44 1156,586 24,24`,
    // Top brand accent bar
    `fill ${card.accent} stroke none rectangle 44,44 1156,56`,
    // Header divider line
    `fill #F4F4F5 stroke none rectangle 84,132 1116,134`,
    // Category badge pill (height 38px: 152..190)
    `fill #FEF2F2 stroke #FECACA stroke-width 1 roundrectangle 84,152 ${84 + badgeWidth},190 8,8`,
    // Footer bar
    `fill #FAFAFA stroke none rectangle 45,512 1155,585`,
    `fill #E4E4E7 stroke none rectangle 45,511 1155,512`,
  ];

  const args = [
    '-size',
    '1200x630',
    'xc:#FAFAFA',
    '-draw',
    drawCommands.join(' '),
    // Composite logo in top-left header
    '(',
    logoPath,
    '-resize',
    '48x48',
    ')',
    '-geometry',
    '+84+68',
    '-composite',
    // Wordmark
    '-font',
    BOLD_FONT,
    '-pointsize',
    '26',
    '-fill',
    '#18181B',
    '-annotate',
    '+144+101',
    'ImageFitHub',
    '-fill',
    '#E5322D',
    '-annotate',
    '+304+101',
    '.',
    // Right header tag
    '-font',
    MONO_FONT,
    '-pointsize',
    '15',
    '-fill',
    '#71717A',
    '-gravity',
    'NorthEast',
    '-annotate',
    '+84+85',
    'FREE BROWSER TOOLS',
    '-gravity',
    'NorthWest',
    // Category badge text (vertically centered inside 152..190 under NorthWest)
    '-font',
    MONO_FONT,
    '-pointsize',
    '14',
    '-fill',
    '#B91C1C',
    '-annotate',
    `+103+${badgeY}`,
    badgeText,
  ];

  // Title lines
  args.push('-font', BOLD_FONT, '-pointsize', String(titleSize), '-fill', '#09090B');
  titleLines.forEach((line, idx) => {
    args.push('-annotate', `+84+${titleStartY + idx * titleLineHeight}`, escapeDrawText(line));
  });

  // Subtitle lines
  args.push('-font', REG_FONT, '-pointsize', '24', '-fill', '#52525B');
  subLines.forEach((line, idx) => {
    args.push('-annotate', `+84+${subStartY + idx * subLineHeight}`, escapeDrawText(line));
  });

  // Footer left & right with identical vertical baseline
  args.push(
    '-font',
    MONO_FONT,
    '-pointsize',
    '14',
    '-fill',
    '#3F3F46',
    '-gravity',
    'SouthWest',
    '-annotate',
    '+84+72',
    'NO SIGNUP · CLIENT-SIDE PRIVACY',
    '-gravity',
    'SouthEast',
    '-fill',
    '#71717A',
    '-annotate',
    '+84+72',
    routeText,
    '-gravity',
    'NorthWest',
    '-strip',
    '+dither',
    '-colors',
    '96',
    `PNG8:${outputPath}`
  );

  await execFileAsync('convert', args);
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  const { imageItems, pdfItems, blogItems } = await loadDataLists();

  const staticCards = [
    {
      file: 'home.png',
      route: '/',
      badge: 'IMAGEFITHUB · 36 FREE TOOLS',
      title: 'Free Online Image & PDF Tools',
      subtitle: 'Resize, compress, convert, remove backgrounds, edit and organize PDFs right in your browser.',
      accent: '#E5322D',
    },
    {
      file: 'tools-index.png',
      route: '/tools',
      badge: 'CATALOG · 25 IMAGE TOOLS',
      title: 'All Free Online Image Tools',
      subtitle: 'Resize, compress, convert JPG/PNG/WEBP, crop, remove backgrounds, upscale and enhance.',
      accent: '#E5322D',
    },
    {
      file: 'pdf-index.png',
      route: '/pdf',
      badge: 'CATALOG · 11 PDF TOOLS',
      title: 'Free Online PDF Tools',
      subtitle: 'Edit, merge, split, rotate, watermark, compress and convert PDFs privately in your browser.',
      accent: '#DC2626',
    },
    {
      file: 'blog-index.png',
      route: '/blog',
      badge: 'JOURNAL · GUIDES & TUTORIALS',
      title: 'Image Optimization & Editing Guides',
      subtitle: 'Practical tutorials on image formats, social media dimensions, compression and Core Web Vitals.',
      accent: '#0F172A',
    },
    {
      file: 'about.png',
      route: '/about',
      badge: 'ABOUT · IMAGEFITHUB',
      title: 'About ImageFitHub',
      subtitle: 'An independently maintained platform offering fast, free, browser-based image and PDF utilities.',
      accent: '#18181B',
    },
    {
      file: 'contact.png',
      route: '/contact',
      badge: 'SUPPORT · CONTACT US',
      title: 'Contact ImageFitHub',
      subtitle: 'Send feature requests, bug reports, or feedback about our image and PDF tools.',
      accent: '#18181B',
    },
    {
      file: 'privacy.png',
      route: '/privacy',
      badge: 'LEGAL · PRIVACY POLICY',
      title: 'Privacy Policy — ImageFitHub',
      subtitle: 'Learn how browser-based file processing, cookies, analytics and advertising work on ImageFitHub.',
      accent: '#18181B',
    },
    {
      file: 'terms.png',
      route: '/terms',
      badge: 'LEGAL · TERMS OF SERVICE',
      title: 'Terms of Service — ImageFitHub',
      subtitle: 'Usage terms for ImageFitHub free browser-based image and PDF tools.',
      accent: '#18181B',
    },
  ];

  const allCards = [...staticCards, ...imageItems, ...pdfItems, ...blogItems];
  for (const card of allCards) {
    await renderCard(card);
  }
  console.log(`Generated ${allCards.length} unique 1200x630 OG images in public/og/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
