import { MODULES, MODULE_GROUPS } from '../data/modules.mjs';
import { SERVICES, SERVICE_GROUPS } from '../data/services.mjs';
import { INDUSTRIES, SOLUTIONS } from '../data/content.mjs';
import { SITE } from '../data/site.mjs';
import { icon } from './icons.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Logo: a shield holding a small AI network (three linked nodes around a core) for "AI security". */
export const LOGO_PATHS = '<path class="lm-shield" d="M12 2.6 4.3 5.7v5.8c0 4.8 3.3 8.8 7.7 10 4.4-1.2 7.7-5.2 7.7-10V5.7z"/><path class="lm-links" d="M12 7.6 8.4 14.2h7.2zM12 7.6v4.4M8.4 14.2 12 12l3.6 2.2"/><circle class="lm-node n1" cx="12" cy="7.6" r="1.55"/><circle class="lm-node n2" cx="8.4" cy="14.2" r="1.55"/><circle class="lm-node n3" cx="15.6" cy="14.2" r="1.55"/><circle class="lm-core" cx="12" cy="12" r="1.2"/>';
const brandMark = `<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24">${LOGO_PATHS}</svg></span>`;
const wordmark = () => { const [a, ...b] = SITE.brand.split('-'); return b.length ? `<span class="wordmark">${esc(a)}<em>-${esc(b.join('-'))}</em></span>` : `<span class="wordmark">${esc(a)}</span>`; };
export const brand = (cls = '') => `<a class="brand ${cls}" href="/" aria-label="${esc(SITE.brand)} home">${brandMark}${wordmark()}</a>`;

/* ---------- Navigation ---------- */
const ddLink = (href, title, text, ic) => `<a class="dd-link" href="${href}">${ic ? `<span class="dd-ico">${icon(ic)}</span>` : ''}<span><b>${esc(title)}</b>${text ? `<small>${esc(text)}</small>` : ''}</span></a>`;

function platformMenu() {
  const cols = MODULE_GROUPS.map((g) => `<div class="dd-col"><p class="dd-h">${esc(g.title)}</p>${MODULES.filter((m) => m.group === g.id).map((m) => ddLink(`/platform/${m.slug}/`, m.title, '', m.icon)).join('')}</div>`).join('');
  return `<div class="dd-grid c4">${cols}</div><div class="dd-foot"><a href="/platform/">Platform overview ${icon('arrow')}</a><a href="/ai-security/">AI Security Center ${icon('arrow')}</a><a href="/pricing/">Plans and pricing ${icon('arrow')}</a></div>`;
}
function solutionsMenu() {
  return `<div class="dd-grid c2">${SOLUTIONS.map((s) => ddLink(`/solutions/#${s.slug}`, s.title, s.text, s.icon)).join('')}</div><div class="dd-foot"><a href="/solutions/">All solutions ${icon('arrow')}</a><a href="/industries/">By industry ${icon('arrow')}</a></div>`;
}
function servicesMenu() {
  const cols = SERVICE_GROUPS.map((g) => `<div class="dd-col"><p class="dd-h">${esc(g.title)}</p>${SERVICES.filter((s) => s.group === g.id).map((s) => `<a class="dd-mini" href="/services/${s.slug}/">${esc(s.short)}</a>`).join('')}</div>`).join('');
  return `<div class="dd-grid c4">${cols}</div><div class="dd-foot"><a href="/services/">All security services ${icon('arrow')}</a></div>`;
}

export const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Platform', href: '/platform/', menu: platformMenu, wide: true },
  { label: 'Solutions', href: '/solutions/', menu: solutionsMenu },
  { label: 'Services', href: '/services/', menu: servicesMenu, wide: true },
  { label: 'AI Security', href: '/ai-security/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Industries', href: '/industries/' },
  { label: 'Resources', href: '/resources/' },
  { label: 'About Us', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

const isCurrent = (path, href) => (href === '/' ? path === '/' : path.startsWith(href));

function header(path) {
  const items = NAV.map((n, i) => {
    const cur = isCurrent(path, n.href) ? ' aria-current="page"' : '';
    if (!n.menu) return `<li><a class="nav-link" href="${n.href}"${cur}>${esc(n.label)}</a></li>`;
    return `<li class="has-dd${n.wide ? ' wide' : ''}"><button class="nav-link dd-toggle" type="button" aria-expanded="false" aria-controls="dd-${i}"${cur ? ' data-current="true"' : ''}>${esc(n.label)} ${icon('chevron', 'chev')}</button><div class="dropdown" id="dd-${i}">${n.menu()}</div></li>`;
  }).join('');
  const drawer = NAV.map((n) => n.menu
    ? `<details class="drawer-group"><summary>${esc(n.label)} ${icon('chevron', 'chev')}</summary><div class="drawer-sub"><a href="${n.href}">${esc(n.label)} overview</a>${(n.label === 'Platform' ? MODULES.map((m) => [`/platform/${m.slug}/`, m.title]) : n.label === 'Services' ? SERVICES.map((s) => [`/services/${s.slug}/`, s.short]) : SOLUTIONS.map((s) => [`/solutions/#${s.slug}`, s.title])).map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</div></details>`
    : `<a class="drawer-link" href="${n.href}"${isCurrent(path, n.href) ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`).join('');
  return `<header class="site-header" data-header>
  <div class="container header-inner">
    ${brand()}
    <nav class="main-nav" aria-label="Main"><ul class="nav-list">${items}</ul></nav>
    <div class="header-actions">
      <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme">${icon('moon', 'i-moon')}${icon('sun', 'i-sun')}</button>
      <a class="btn btn-primary btn-login hide-xs" href="/login/">${icon('lock', 'btn-ico-l')}Login</a>
      <button class="icon-btn menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="drawer" aria-label="Open menu">${icon('menu', 'i-open')}${icon('close', 'i-close')}</button>
    </div>
  </div>
</header>
  <div class="drawer" id="drawer" data-drawer>
    <nav class="drawer-nav" aria-label="Mobile">${drawer}</nav>
    <div class="drawer-cta"><a class="btn btn-secondary" href="/pricing/">See plans</a><a class="btn btn-primary" href="/login/">Login</a></div>
  </div>`;
}

/* ---------- Footer ---------- */
function footer() {
  const groups = [
    ['Platform', [['/platform/', 'Platform overview'], ...MODULES.slice(0, 6).map((m) => [`/platform/${m.slug}/`, m.title]), ['/pricing/', 'Pricing']]],
    ['Security services', [['/services/', 'All services'], ...SERVICES.filter((s) => s.status === 'available').slice(0, 6).map((s) => [`/services/${s.slug}/`, s.short])]],
    ['AI security', [['/ai-security/', 'AI Security Center'], ['/ai-security/governance/', 'AI Governance'], ['/ai-security/red-teaming/', 'AI Red Teaming'], ['/services/ai-llm-security-assessment/', 'AI and LLM assessment']]],
    ['Industries', [['/industries/', 'All industries'], ...INDUSTRIES.slice(0, 5).map((d) => [`/industries/${d.slug}/`, d.title])]],
    ['Resources', [['/resources/', 'Resources'], ['/blog/', 'Security blog'], ['/sample-report/', 'Sample report'], ['/case-studies/', 'Case studies'], ['/trust/', 'Trust and security']]],
    ['Company', [['/about/', 'About us'], ['/contact/', 'Contact'], ['/pricing/', 'Plans and pricing'], ['/login/', 'Login'], ['/consultation/', 'Security consultation']]],
  ];
  const social = SITE.social.map((s) => s.href
    ? `<a class="social" href="${esc(s.href)}" rel="noopener" aria-label="${esc(s.label)}">${esc(s.short)}</a>`
    : `<span class="social is-placeholder" title="${esc(s.label)} link to be added" aria-label="${esc(s.label)} (link to be added)">${esc(s.short)}</span>`).join('');
  return `<footer class="site-footer">
  <div class="container">
    <div class="foot-top">
      <div class="foot-about">
        ${brand()}
        <p>${esc(SITE.tagline)} One platform and expert services for applications, APIs, cloud, networks, identities and AI.</p>
        <ul class="foot-contact">
          <li>${icon('mail')}<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></li>
          ${SITE.phone ? `<li>${icon('phone')}<span>${esc(SITE.phone)}</span></li>` : ''}
          ${SITE.address ? `<li>${icon('building')}<span>${esc(SITE.address)}</span></li>` : ''}
        </ul>
        <div class="socials">${social}</div>
      </div>
      <div class="foot-links">${groups.map(([t, links]) => `<nav aria-label="${esc(t)}"><h2>${esc(t)}</h2><ul>${links.map(([h, l]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></nav>`).join('')}</div>
    </div>
    <div class="foot-bottom">
      <p>© <span data-year>2026</span> ${esc(SITE.brand)}. Company name and contact details are placeholders until confirmed.</p>
      <ul><li><a href="/privacy/">Privacy policy</a></li><li><a href="/terms/">Terms and conditions</a></li><li><a href="/cookies/">Cookie preferences</a></li><li><a href="/trust/#disclosure">Responsible disclosure</a></li></ul>
    </div>
  </div>
</footer>`;
}

/* ---------- Document ---------- */
const THEME_BOOT = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light')}catch(e){}document.documentElement.classList.add('js')})();`;

export function layout(page, assets) {
  const canonical = SITE.url ? `${SITE.url}${page.path}` : '';
  const title = page.path === '/' ? `${SITE.brand} · ${page.title}` : `${page.title} · ${SITE.brand}`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.brand, ...(SITE.url ? { url: SITE.url } : {}) }];
  if (page.faq?.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: page.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  const config = { formEndpoint: SITE.formEndpoint, email: SITE.email, portalUrl: SITE.portalUrl };
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#070d1a" media="(prefers-color-scheme: dark)">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(page.description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
<meta property="og:image" content="${SITE.url}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>${THEME_BOOT}</script>
${page.headScript ? `<script>${page.headScript}</script>` : ''}
<link rel="stylesheet" href="${assets.css}">
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld).replace(/</g, '\\u003c')}</script>
<script>window.SITE_CONFIG=${JSON.stringify(config).replace(/</g, '\\u003c')};</script>
<script src="${assets.js}" defer></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${header(page.path)}
<main id="main" tabindex="-1">
${page.body}
</main>
${footer()}
</body>
</html>
`;
}
