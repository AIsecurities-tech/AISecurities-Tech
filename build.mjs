/**
 * Static build: renders every page to dist/<path>/index.html, copies assets with a content hash,
 * writes sitemap.xml, robots.txt, favicon.svg and og-image.png. Uses only Node built-ins.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { ARTICLES, INDUSTRIES } from './src/data/content.mjs';
import { MODULES } from './src/data/modules.mjs';
import { SERVICES } from './src/data/services.mjs';
import { SITE } from './src/data/site.mjs';
import { layout } from './src/templates/layout.mjs';
import { home, modulePage, platformOverview } from './src/templates/pages.mjs';
import * as P from './src/templates/pages2.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');

export function allPages() {
  return [
    home(), P.aboutPage(), platformOverview(), ...MODULES.map(modulePage),
    P.aiPage(), P.aiSubPage('governance'), P.aiSubPage('redTeaming'),
    P.solutionsPage(), P.servicesIndex(), ...SERVICES.map(P.servicePage),
    P.industriesIndex(), ...INDUSTRIES.map(P.industryPage),
    P.resourcesPage(), P.blogIndex(), ...ARTICLES.map(P.articlePage), P.caseStudiesPage(), P.sampleReportPage(),
    P.trustPage(), P.pricingPage(), P.contactPage(), P.demoPage(), P.consultationPage(),
    P.privacyPage(), P.termsPage(), P.cookiesPage(), P.notFoundPage(),
  ];
}

function hashed(src, name, ext) {
  const data = readFileSync(join(ROOT, src));
  const h = createHash('sha256').update(data).digest('hex').slice(0, 10);
  const file = `assets/${name}.${h}.${ext}`;
  writeFileSync(join(DIST, file), data);
  return `/${file}`;
}

/* Minimal PNG encoder for the social-sharing image (a brand gradient). */
function crc32(buf) { let c, crc = 0xffffffff; for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); }
function ogImage(w = 1200, h = 630) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const t = x / w, u = y / h, glow = Math.max(0, 1 - Math.hypot(x - w * 0.72, y - h * 0.45) / 520);
      const o = y * (w * 3 + 1) + 1 + x * 3;
      raw[o] = Math.min(255, 7 + 30 * t + 60 * glow); raw[o + 1] = Math.min(255, 13 + 40 * u + 120 * glow); raw[o + 2] = Math.min(255, 26 + 70 * t + 150 * glow);
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#1f5eff"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs><rect width="24" height="24" rx="6" fill="url(#g)"/><path d="M12 4.5 6.5 6.7v4.1c0 3.4 2.3 6.2 5.5 7 3.2-.8 5.5-3.6 5.5-7V6.7z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="m9.5 11.5 1.8 1.8 3.2-3.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function build() {
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(join(DIST, 'assets'), { recursive: true });
  if (existsSync(join(ROOT, 'public'))) cpSync(join(ROOT, 'public'), DIST, { recursive: true });
  const assets = { css: hashed('src/styles/main.css', 'main', 'css'), js: hashed('src/scripts/main.js', 'main', 'js') };
  const pages = allPages();
  for (const page of pages) {
    const out = page.file ? join(DIST, page.file) : join(DIST, page.path, 'index.html');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, layout(page, assets));
  }
  const urls = pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${SITE.sitemapUrl}${p.path}</loc></url>`).join('\n');
  writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.sitemapUrl}/sitemap.xml\n`);
  writeFileSync(join(DIST, 'favicon.svg'), FAVICON);
  writeFileSync(join(DIST, 'og-image.png'), ogImage());
  return pages;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const pages = build();
  console.log(`Built ${pages.length} pages into dist/`);
}
