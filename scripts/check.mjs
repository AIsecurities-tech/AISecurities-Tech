/**
 * Quality checks over dist/: every page has a title, a meta description and exactly one h1; images
 * have alt text; ids are unique; every internal link and #anchor resolves; no banned claims appear;
 * the sitemap lists only real pages; and the JavaScript parses. Exits 1 on any failure.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const BANNED = [/free trial(?!\?)/i, /free demo/i, /\bcertified\b(?! or)/i, /guarantee(d)? (compliance|security)/i, /trusted by \d/i, /lorem ipsum/i];
const ALLOW_BANNED = [/No free (plan|trial)/gi, /Is your company certified\?/i, /Will this make us certified\?/i, /Is there a free trial\?/i, /No free plan and no free trial/i, /No\. Every plan is a paid subscription/i];

const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.html')) files.push(p); } })(DIST);

const urlOf = (file) => { const r = relative(DIST, file).split(sep).join('/'); return r === 'index.html' ? '/' : r.endsWith('/index.html') ? `/${r.slice(0, -10)}` : `/${r}`; };
const pages = new Map(files.map((f) => [urlOf(f), readFileSync(f, 'utf8')]));
const idsOf = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const errors = [];
const err = (page, msg) => errors.push(`${page}: ${msg}`);

for (const [url, html] of pages) {
  if (!/<title>[^<]{5,}<\/title>/.test(html)) err(url, 'missing <title>');
  const desc = html.match(/<meta name="description" content="([^"]*)"/);
  if (!desc || desc[1].length < 40) err(url, 'missing or short meta description');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) err(url, `${h1} <h1> elements`);
  for (const img of html.match(/<img\b[^>]*>/g) || []) if (!/\salt="/.test(img)) err(url, `image without alt: ${img.slice(0, 60)}`);
  const ids = idsOf(html); const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) err(url, `duplicate ids: ${[...new Set(dup)].join(', ')}`);
  for (const [, href] of html.matchAll(/\shref="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    const [pathPart, hash] = href.split('#');
    const path = (pathPart || url).split('?')[0];
    if (path.startsWith('/assets/') || /\.(svg|png|xml|txt|css|js)$/.test(path)) { if (!existsSync(join(DIST, path))) err(url, `missing asset ${path}`); continue; }
    const target = pages.get(path);
    if (!target) { err(url, `broken link ${href}`); continue; }
    if (hash && !idsOf(target).includes(hash)) err(url, `broken anchor ${href}`);
  }
  let t = text(html);
  for (const a of ALLOW_BANNED) t = t.replace(a, '');
  for (const b of BANNED) if (b.test(t)) err(url, `banned claim matches ${b}`);
  for (const [, j] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(j); } catch { err(url, 'invalid JSON-LD'); } }
}

const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) if (!pages.has(loc.replace(/^https?:\/\/[^/]+/, ''))) err('sitemap.xml', `lists missing page ${loc}`);
if (!existsSync(join(DIST, 'robots.txt'))) err('robots.txt', 'missing');

const js = readdirSync(join(DIST, 'assets')).find((f) => f.endsWith('.js'));
try { new Function(readFileSync(join(DIST, 'assets', js), 'utf8')); } catch (e) { err('main.js', `does not parse: ${e.message}`); }

if (errors.length) { console.error(`${errors.length} problem(s):\n  ${errors.join('\n  ')}`); process.exit(1); }
console.log(`OK: ${pages.size} pages, all links, anchors, titles, descriptions, headings and claims checked.`);
