import { PLANS } from '../data/content.mjs';
import { STATUS } from '../data/site.mjs';
import { esc } from './layout.mjs';
import { icon } from './icons.mjs';

export const badge = (s) => `<span class="badge badge-${s}" title="${esc(STATUS[s].text)}">${esc(STATUS[s].label)}</span>`;

export const statusLegend = () => `<div class="legend" role="note" aria-label="What the labels mean">${Object.keys(STATUS).map((k) => `<span>${badge(k)} ${esc(STATUS[k].text)}</span>`).join('')}</div>`;

export const btn = (href, label, kind = 'primary', ic = 'arrow') => `<a class="btn btn-${kind}" href="${href}">${esc(label)}${ic ? icon(ic, 'btn-ico') : ''}</a>`;

export const sectionHead = ({ kicker, title, lead, center = false, id }) => `<div class="sec-head${center ? ' center' : ''}" data-reveal>
  ${kicker ? `<p class="eyebrow">${esc(kicker)}</p>` : ''}
  <h2${id ? ` id="${id}"` : ''}>${title}</h2>
  ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
</div>`;

export const section = (inner, { id, cls = '', label } = {}) => `<section class="section ${cls}"${id ? ` id="${id}"` : ''}${label ? ` aria-labelledby="${label}"` : ''}><div class="container">${inner}</div></section>`;

export const breadcrumb = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([h, l], i) => i === items.length - 1 ? `<li aria-current="page">${esc(l)}</li>` : `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ol></nav>`;

export function pageHero({ crumbs, kicker, title, lead, ctas = [], visual = '', cls = '' }) {
  return `<section class="page-hero ${cls}">
  <div class="hero-bg" aria-hidden="true"><i></i><i></i></div>
  <div class="container page-hero-inner${visual ? ' has-visual' : ''}">
    <div class="page-hero-copy">
      ${crumbs ? breadcrumb(crumbs) : ''}
      ${kicker ? `<p class="eyebrow" data-reveal>${esc(kicker)}</p>` : ''}
      <h1 data-reveal>${title}</h1>
      ${lead ? `<p class="lead" data-reveal>${esc(lead)}</p>` : ''}
      ${ctas.length ? `<div class="actions" data-reveal>${ctas.join('')}</div>` : ''}
    </div>
    ${visual ? `<div class="page-hero-visual" data-reveal>${visual}</div>` : ''}
  </div>
</section>`;
}

/** A feature card: customer-friendly title, one line, status. */
export const featureCard = ([title, text, status], ic = 'check', i = 0) => `<article class="card feature-card" data-reveal style="--i:${i % 6}">
  <div class="card-top"><span class="card-ico">${icon(ic)}</span>${badge(status)}</div>
  <h3>${esc(title)}</h3>
  <p>${esc(text)}</p>
</article>`;

/** A linked card with a business impact line and a Learn more link. */
export const linkCard = ({ href, ic, title, text, impact, status, cls = '' }, i = 0) => `<a class="card link-card ${cls}" href="${href}" data-reveal style="--i:${i % 6}">
  <div class="card-top"><span class="card-ico">${icon(ic)}</span>${status ? badge(status) : ''}</div>
  <h3>${esc(title)}</h3>
  <p>${esc(text)}</p>
  ${impact ? `<p class="impact">${icon('trend')}<span>${esc(impact)}</span></p>` : ''}
  <span class="more">Learn more ${icon('arrow')}</span>
</a>`;

export const grid = (cards, cols = 3, cls = '') => `<div class="grid g${cols} ${cls}">${cards.join('')}</div>`;

export const checkList = (items, cls = '') => `<ul class="check-list ${cls}">${items.map((t) => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}</ul>`;

/** Plain language first, technical details on request. */
export function finding(ex) {
  if (!ex) return '';
  const rows = [['What is the issue?', ex.what], ['Why does it matter?', ex.why], ['What could happen?', ex.could], ['What should be fixed?', ex.fix], ['Recommended priority', ex.priority], ['How do we track it?', ex.track]];
  return `<article class="finding finding-${ex.level}" data-reveal>
  <header class="finding-head"><span class="finding-level">${icon(ex.level === 'medium' ? 'trend' : 'alert')}${esc(ex.label)}</span><span class="finding-note">Illustrative example</span></header>
  <h3>${esc(ex.title)}</h3>
  <dl class="finding-grid">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <details class="tech"><summary>Technical details ${icon('chevron', 'chev')}</summary><dl>${ex.technical.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd><code>${esc(v)}</code></dd></div>`).join('')}</dl></details>
</article>`;
}

export const faq = (items, title = 'Frequently asked questions') => !items?.length ? '' : section(`${sectionHead({ kicker: 'FAQ', title: esc(title), center: true, id: 'faq-h' })}<div class="faq">${items.map(([q, a], i) => `<details class="faq-item" data-reveal style="--i:${i % 6}"><summary>${esc(q)}<span class="faq-sign" aria-hidden="true"></span></summary><div class="faq-body"><p>${esc(a)}</p></div></details>`).join('')}</div>`, { label: 'faq-h' });

export const ctaBand = ({ title = 'Make your cybersecurity simple, visible and manageable.', text = 'Plans from ₹1,999 a month, in INR or USD. Every test runs inside a scope you sign, and every finding is reviewed by an analyst.', primary = ['/pricing/', 'See plans and pricing'], secondary = ['/login/', 'Login to the portal'] } = {}) => `<section class="section cta-section"><div class="container"><div class="cta-band" data-reveal>
  <div class="cta-glow" aria-hidden="true"></div>
  <h2>${esc(title)}</h2><p>${esc(text)}</p>
  <div class="actions">${btn(primary[0], primary[1], 'light')}${btn(secondary[0], secondary[1], 'outline-light', '')}</div>
</div></div></section>`;

export const browserFrame = (url, inner, cls = '') => `<div class="frame ${cls}"><div class="frame-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(url)}</span></div><div class="frame-body">${inner}</div></div>`;

/** Decorative dashboard mock. Fictional data. */
export function dashboardMock() {
  const rows = [['crit', 'SQL injection in shop search', 'Critical'], ['high', 'Orders readable across customers', 'High'], ['high', 'Public storage bucket', 'High'], ['med', 'Email spoofing protection not enforced', 'Medium']];
  const inner = `<div class="mock" aria-hidden="true">
    <aside class="mock-side">${['layers', 'globe', 'plug', 'cloud', 'bug', 'doc', 'sparkle'].map((ic, i) => `<span class="${i === 0 ? 'on' : ''}">${icon(ic)}</span>`).join('')}</aside>
    <div class="mock-main">
      <div class="mock-kpis">
        <div><small>Security score</small><b class="up" data-count="72">72</b><em>+14 this month</em></div>
        <div><small>Critical and high</small><b class="bad" data-count="8">8</b><em>3 due this week</em></div>
        <div><small>Fixed on time</small><b><span data-count="86">86</span>%</b><em>last 90 days</em></div>
      </div>
      <div class="mock-row">
        <div class="mock-card"><p>Score trend</p><svg class="spark" viewBox="0 0 300 90" preserveAspectRatio="none"><path class="spark-area" d="M0 80 C40 76 60 70 90 64 S150 58 180 46 S240 40 270 28 L300 22 L300 90 L0 90Z"/><path class="spark-line" pathLength="100" d="M0 80 C40 76 60 70 90 64 S150 58 180 46 S240 40 270 28 L300 22"/></svg></div>
        <div class="mock-card"><p>Fix these first</p>${rows.map(([c, t, l]) => `<div class="mock-line"><span class="sev sev-${c}">${l}</span><span>${t}</span></div>`).join('')}</div>
      </div>
    </div>
  </div>`;
  return browserFrame('portal.example.com/dashboard', inner, 'frame-dash');
}

/** Animated hero visual: connected assets around a shield. Decorative. */
export function heroVisual() {
  const nodes = [['cloud', 'Cloud', 260, 60], ['code', 'Applications', 430, 150], ['plug', 'APIs', 430, 330], ['sparkle', 'AI systems', 260, 420], ['server', 'Servers', 90, 330], ['key', 'Identities', 90, 150]];
  const links = nodes.map(([, , x, y], i) => `<line class="link l${i}" x1="260" y1="240" x2="${x}" y2="${y}"/>`).join('');
  const dots = nodes.map(([, , x, y], i) => `<circle class="packet p${i}" r="3.5"><animateMotion dur="${3 + i * 0.4}s" repeatCount="indefinite" path="M260 240 L${x} ${y}"/></circle>`).join('');
  const nodeEls = nodes.map(([ic, label, x, y], i) => `<g class="node n${i}" transform="translate(${x} ${y})"><circle class="node-glow" r="34"/><circle class="node-ring" r="26"/><g transform="translate(-12 -12)" class="node-ico">${icon(ic).replace('<svg', '<svg width="24" height="24"')}</g><text y="48" text-anchor="middle">${label}</text></g>`).join('');
  return `<div class="hero-visual" role="img" aria-label="Your clouds, applications, APIs, AI systems, servers and identities connected to one security platform">
  <svg viewBox="0 0 520 480" aria-hidden="true">
    <defs><radialGradient id="hv-core" cx="50%" cy="50%" r="50%"><stop offset="0" class="hv-stop" stop-opacity=".45"/><stop offset="1" class="hv-stop" stop-opacity="0"/></radialGradient></defs>
    <circle class="orbit o1" cx="260" cy="240" r="120"/><circle class="orbit o2" cx="260" cy="240" r="190"/>
    ${links}${dots}
    <circle cx="260" cy="240" r="96" fill="url(#hv-core)" class="core-glow"/>
    <g class="core" transform="translate(260 240)"><circle r="50" class="core-disc"/><path transform="translate(-24 -26) scale(2)" class="core-shield" d="M12 3 4.5 6v5.5c0 4.6 3.1 8.4 7.5 9.5 4.4-1.1 7.5-4.9 7.5-9.5V6z"/><path transform="translate(-24 -26) scale(2)" class="core-check" d="m8.5 12 2.5 2.5 4.5-5"/></g>
    ${nodeEls}
  </svg>
  <div class="chip chip-a" aria-hidden="true">${icon('alert')}<span><b>Risk found</b><small>Public storage bucket</small></span></div>
  <div class="chip chip-b" aria-hidden="true">${icon('shieldCheck')}<span><b>Fixed and verified</b><small>Retest passed</small></span></div>
</div>`;
}

/** Illustrative AI assistant conversation inside a frame. */
export function chatMock(chats) {
  const tabs = chats.map((c, i) => `<button type="button" class="chat-q" role="tab" aria-selected="${i === 0}" aria-controls="chat-${i}" id="chat-tab-${i}">${esc(c.q)}</button>`).join('');
  const panels = chats.map((c, i) => `<div class="chat-panel" role="tabpanel" id="chat-${i}" aria-labelledby="chat-tab-${i}"${i ? ' data-hidden' : ''}>
    <p class="bubble me">${esc(c.q)}</p>
    <div class="bubble ai">${c.a.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="cite">${esc(c.cite)}</p><p class="gate">${icon('users')}${esc(c.note)}</p></div>
  </div>`).join('');
  return browserFrame('portal.example.com/ai/assistant', `<div class="chat" data-tabs>
    <div class="chat-head"><span class="ai-dot" aria-hidden="true"></span><b>AI security assistant</b><span class="tag">Illustrative</span></div>
    <p class="chat-ctx">Context: Example Retail · Production · AWS account</p>
    ${panels}
    <div class="chat-qs" role="tablist" aria-label="Example questions">${tabs}</div>
  </div>`, 'frame-chat');
}

export const tiles = (items, cls = '') => `<ul class="tiles ${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

export const steps = (items) => `<ol class="steps">${items.map(([a, b, c], i) => {
  const [ic, title, text] = c === undefined ? ['check', a, b] : [a, b, c];
  return `<li data-reveal style="--i:${i % 6}"><span class="step-num">${String(i + 1).padStart(2, '0')}</span><span class="step-ico">${icon(ic)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`;
}).join('')}</ol>`;

/** The four plans with the INR/USD and monthly/annual switches. One per page (main.js drives it). */
export function plansBlock({ level = 'h2' } = {}) {
  const fmt = (n, c) => (c === 'INR' ? '₹' + n.toLocaleString('en-IN') : '$' + n);
  const cards = PLANS.map((p, i) => `<article class="card plan${p.popular ? ' popular' : ''}" data-reveal style="--i:${i}" aria-labelledby="plan-${p.id}">
    ${p.popular ? '<span class="plan-ribbon">Most popular</span>' : ''}
    <${level} class="h3" id="plan-${p.id}">${esc(p.name)}</${level}><p class="muted">${esc(p.blurb)}</p>
    <p class="price"><b data-price data-inr-m="${fmt(p.inr[0], 'INR')}" data-inr-y="${fmt(p.inr[1], 'INR')}" data-usd-m="${fmt(p.usd[0], 'USD')}" data-usd-y="${fmt(p.usd[1], 'USD')}">${fmt(p.inr[0], 'INR')}</b><span data-price-note>per month</span></p>
    <a class="btn ${p.popular ? 'btn-primary' : 'btn-secondary'} btn-block" href="/contact/?plan=${p.id}">Choose ${esc(p.name)}<span class="sr-only"> plan</span></a>
    ${checkList(p.features)}
  </article>`).join('');
  return `<div class="price-controls" data-pricing>
    <div class="seg" role="group" aria-label="Currency"><button type="button" aria-pressed="true" data-currency="INR">₹ INR</button><button type="button" aria-pressed="false" data-currency="USD">$ USD</button></div>
    <div class="seg" role="group" aria-label="Billing"><button type="button" aria-pressed="true" data-billing="m">Monthly</button><button type="button" aria-pressed="false" data-billing="y">Annual <em>save 20%</em></button></div>
  </div>
  <p class="muted small center" data-tax-note>Prices in Indian rupees, excluding GST.</p>
  <p class="sr-only" role="status" aria-live="polite" data-price-status></p>
  <div class="grid g4 plans">${cards}</div>
  <ul class="plan-facts" aria-label="Plan terms"><li>${icon('check')}No free plan</li><li>${icon('check')}No free trial</li><li>${icon('check')}Billed in INR or USD</li><li>${icon('check')}Annual billing saves 20%</li></ul>`;
}

/* ---------- Richer page blocks (shared by every page template) ---------- */

/** A summary card for the page hero: title, then rows of [icon, bold, small]. */
export const heroCard = (title, rows) => `<div class="about-visual" aria-hidden="true"><p class="eyebrow">${esc(title)}</p>${rows.map(([ic, b, s], i) => `<div class="aq" style="--k:${i}"><span class="card-ico">${icon(ic)}</span><div><b>${esc(b)}</b><span>${esc(s)}</span></div></div>`).join('')}</div>`;

/** A gradient insight card. */
export const quoteCard = (text, footer) => `<blockquote class="about-quote" data-reveal><span class="aq-mark" aria-hidden="true">“</span><p>${esc(text)}</p>${footer ? `<footer>${esc(footer)}</footer>` : ''}</blockquote>`;

/** A row of facts that count up. items: [number, label]. */
export const statStrip = (items, label) => `<ul class="stats" data-reveal aria-label="${esc(label)}">${items.map(([n, l]) => `<li><b data-count="${n}">${n}</b><span>${esc(l)}</span></li>`).join('')}</ul>`;

/** Cards for who something is for. items: [icon, title, text]. */
export const audienceGrid = (items) => grid(items.map(([ic, t, x], i) => `<article class="card audience" data-reveal style="--i:${i}"><span class="card-ico">${icon(ic)}</span><div><h3>${esc(t)}</h3><p>${esc(x)}</p></div></article>`), items.length % 3 === 0 ? 3 : 2);

/** Promises with a shield tick. */
export const promises = (items) => `<ul class="promises">${items.map((x, i) => `<li style="--k:${i}">${icon('shieldCheck')}<span>${esc(x)}</span></li>`).join('')}</ul>`;

/** Icon cards: [icon, title, text]. */
export const iconCards = (items, cols = 3) => grid(items.map(([ic, t, x], i) => `<article class="card why-card" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`), cols);

/** Plan comparison table; scrolls sideways on small screens with the feature column fixed. */
export function compareTable(rows, plans) {
  const cell = (v) => v === true ? `<td class="yes"><span aria-hidden="true">✓</span><span class="sr-only">Included</span></td>` : v === false ? `<td class="no"><span aria-hidden="true">—</span><span class="sr-only">Not included</span></td>` : `<td>${esc(v)}</td>`;
  return `<div class="compare-wrap" role="region" aria-labelledby="cmp-h" tabindex="0"><table class="compare"><caption class="sr-only">Features included in each plan</caption>
    <thead><tr><th scope="col">Feature</th>${plans.map((p) => `<th scope="col"${p.popular ? ' class="pop"' : ''}>${esc(p.name)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([f, ...v]) => `<tr><th scope="row">${esc(f)}</th>${v.map(cell).join('')}</tr>`).join('')}</tbody></table></div>`;
}
