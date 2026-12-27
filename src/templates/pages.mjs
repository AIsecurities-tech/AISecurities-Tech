import { AI_CHAT, AI_FRAMEWORKS, AI_GUARDRAILS, AI_PAGES, AI_PROVIDERS, AI_SECTIONS } from '../data/ai.mjs';
import { ARTICLES, CHALLENGES, ECOSYSTEM, HERO_ROTATOR, HOME_FAQ, HOW_IT_WORKS, INDUSTRIES, PLANS, PRICING_FAQ, PROTECT, SOLUTIONS, WHY } from '../data/content.mjs';
import { EXAMPLES, MODULES, MODULE_GROUPS } from '../data/modules.mjs';
import { SERVICES, SERVICE_GROUPS, SHARED_FAQ, STEPS } from '../data/services.mjs';
import { SITE, STATUS } from '../data/site.mjs';
import { badge, breadcrumb, browserFrame, btn, chatMock, checkList, ctaBand, dashboardMock, faq, featureCard, finding, grid, heroVisual, linkCard, pageHero, plansBlock, section, sectionHead, statusLegend, steps, tiles } from './components.mjs';
import { icon } from './icons.mjs';
import { esc } from './layout.mjs';

const moduleBySlug = (s) => MODULES.find((m) => m.slug === s);
const serviceBySlug = (s) => SERVICES.find((x) => x.slug === s);
const allFeatures = [...MODULES.flatMap((m) => m.features), ...AI_SECTIONS.flatMap((s) => s.features)];
const countStatus = (list) => ({ available: list.filter((f) => f[2] === 'available').length, integration: list.filter((f) => f[2] === 'integration').length, planned: list.filter((f) => f[2] === 'planned').length });

/* ---------- Forms ---------- */
const FORM_TYPES = {
  demo: { heading: 'Request a demo', button: 'Request my demo', intro: 'See the platform with a security engineer. We will reply within one business day to book a time.' },
  sales: { heading: 'Contact sales', button: 'Send to sales', intro: 'Questions about plans, pricing or partnerships. We reply within one business day.' },
  consultation: { heading: 'Book a security consultation', button: 'Book my consultation', intro: 'Tell us what you need to protect. A security expert will reply within one business day.' },
};
const INDUSTRY_OPTIONS = [...INDUSTRIES.map((d) => d.title), 'Other'];

export function leadForm(type) {
  const t = FORM_TYPES[type];
  const f = (name) => `${type}-${name}`;
  const services = [['not-sure', 'Not sure yet'], ['platform', 'Platform subscription'], ...SERVICES.map((s) => [s.slug, s.title])];
  return `<form class="lead-form card" data-form="${type}" novalidate aria-labelledby="${f('h')}">
  <h2 id="${f('h')}">${esc(t.heading)}</h2>
  <p class="muted">${esc(t.intro)}</p>
  <div class="form-grid">
    <div class="field"><label for="${f('name')}">Name <span aria-hidden="true">*</span></label><input id="${f('name')}" name="name" autocomplete="name" required maxlength="120" aria-describedby="${f('name')}-err"><p class="field-err" id="${f('name')}-err"></p></div>
    <div class="field"><label for="${f('email')}">Business email <span aria-hidden="true">*</span></label><input id="${f('email')}" name="email" type="email" autocomplete="email" required maxlength="160" aria-describedby="${f('email')}-err"><p class="field-err" id="${f('email')}-err"></p></div>
    <div class="field"><label for="${f('company')}">Company <span aria-hidden="true">*</span></label><input id="${f('company')}" name="company" autocomplete="organization" required maxlength="160" aria-describedby="${f('company')}-err"><p class="field-err" id="${f('company')}-err"></p></div>
    <div class="field"><label for="${f('phone')}">Phone <span class="opt">(optional)</span></label><input id="${f('phone')}" name="phone" type="tel" autocomplete="tel" maxlength="30" aria-describedby="${f('phone')}-err"><p class="field-err" id="${f('phone')}-err"></p></div>
    <div class="field"><label for="${f('industry')}">Industry</label><select id="${f('industry')}" name="industry"><option value="">Choose an industry</option>${INDUSTRY_OPTIONS.map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>
    <div class="field"><label for="${f('service')}">Interested service</label><select id="${f('service')}" name="service" data-service-select>${services.map(([val, label]) => `<option value="${esc(val)}">${esc(label)}</option>`).join('')}</select></div>
    <div class="field full"><label for="${f('message')}">Message <span class="opt">(optional)</span></label><textarea id="${f('message')}" name="message" rows="4" maxlength="2000"></textarea></div>
    <div class="hp" aria-hidden="true"><label for="${f('website')}">Leave this field empty</label><input id="${f('website')}" name="website" tabindex="-1" autocomplete="off"></div>
    <div class="field full check"><input id="${f('consent')}" name="consent" type="checkbox" required aria-describedby="${f('consent')}-err"><label for="${f('consent')}">I agree that ${esc(SITE.brand)} may contact me about this request. See the <a href="/privacy/">privacy policy</a>.</label><p class="field-err" id="${f('consent')}-err"></p></div>
  </div>
  <input type="hidden" name="type" value="${type}">
  <button class="btn btn-primary btn-block" type="submit">${esc(t.button)}${icon('arrow', 'btn-ico')}</button>
  <p class="form-status" role="status" aria-live="polite"></p>
</form>`;
}

/* ---------- Home ---------- */
export function home() {
  const counts = countStatus(allFeatures);
  const protectTabs = `<div class="tabs" data-tabs>
    <div class="tab-list" role="tablist" aria-label="What we protect">${PROTECT.map((p, i) => `<button type="button" role="tab" id="pt-${p.id}" aria-controls="pp-${p.id}" aria-selected="${i === 0}" class="tab">${icon(p.icon)}<span>${esc(p.title)}</span></button>`).join('')}</div>
    ${PROTECT.map((p, i) => `<div class="tab-panel" role="tabpanel" id="pp-${p.id}" aria-labelledby="pt-${p.id}"${i ? ' data-hidden' : ''}><div class="tab-panel-inner">
      <div class="tp-copy">
        <div class="tp-head"><span class="card-ico">${icon(p.icon)}</span>${badge(p.status)}</div>
        <h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${checkList(p.points)}
        <div class="tp-links"><a class="btn btn-primary" href="${p.href}">Explore ${esc(p.title.toLowerCase())}${icon('arrow', 'btn-ico')}</a>${p.services.map(([h, l]) => `<a class="text-link" href="${h}">${esc(l)} ${icon('arrow')}</a>`).join('')}</div>
      </div>
      ${browserFrame(`${p.url} · example checks`, `<ul class="tp-checks">${p.checks.map(([st, t], k) => `<li class="tp-${st}" style="--k:${k}"><span class="tp-mark" aria-hidden="true"></span><span>${esc(t)}</span><span class="tp-word">${st === 'bad' ? 'Fix' : st === 'warn' ? 'Review' : 'Pass'}</span></li>`).join('')}</ul><p class="tp-note">${p.status === 'planned' ? 'Planned service. Illustrative example of a future result.' : 'Illustrative example. Real results appear in your portal after an analyst reviews them.'}</p>`, 'tp-frame')}
    </div></div>`).join('')}
  </div>`;
  const core = ['unified-security-management', 'attack-surface-management', 'vulnerability-management', 'application-security', 'api-security', 'cloud-security', 'devsecops', 'compliance'].map(moduleBySlug);
  const featuredServices = ['vapt', 'web-application-penetration-testing', 'api-security-testing', 'cloud-security-assessment', 'attack-surface-management', 'ai-llm-security-assessment'].map(serviceBySlug);
  const body = `
<section class="hero">
  <div class="hero-bg" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="container hero-inner">
    <div class="hero-copy">
      <p class="eyebrow" data-reveal>Unified cybersecurity platform and services</p>
      <h1 data-reveal>One Platform. Complete Cybersecurity. <span class="sr-only">Total Visibility.</span><span class="rot" aria-hidden="true"><span class="rot-word grad" data-rot-word>${esc(HERO_ROTATOR[0][0])}</span></span></h1>
      <p class="lead" data-reveal>Protect your digital business with unified cybersecurity covering applications, cloud infrastructure, networks, identities, vulnerabilities and AI systems.</p>
      <div class="rot-line" data-reveal data-rotator="${esc(JSON.stringify(HERO_ROTATOR))}">
        <span class="rot-ico" aria-hidden="true">${icon('sparkle')}</span>
        <p class="rot-text" data-rot-text>${esc(HERO_ROTATOR[0][1])}</p>
        <button class="rot-pause" type="button" data-rot-pause aria-pressed="false" aria-label="Pause the rotating highlights">${icon('pause', 'i-pause')}${icon('play', 'i-play')}</button>
        <span class="rot-bar" aria-hidden="true" data-rot-bar></span>
      </div>
      <div class="actions" data-reveal>${btn('/consultation/', 'Book a Security Consultation')}${btn('/platform/', 'Explore Our Platform', 'secondary', '')}</div>
      <ul class="hero-points" data-reveal><li>${icon('fingerprint')}We test only what you prove you own</li><li>${icon('pen')}You sign the scope</li><li>${icon('users')}People review every finding</li></ul>
    </div>
    ${heroVisual()}
  </div>
</section>

<section class="section eco" aria-labelledby="eco-h"><div class="container">
  <h2 class="eco-title" id="eco-h" data-reveal>Works across the clouds, tools and frameworks you already use</h2>
  <div class="eco-rows" data-reveal>
    <div><p class="eco-label">Clouds</p>${tiles(ECOSYSTEM.clouds, 'tiles-strong')}</div>
    <div><p class="eco-label">Scanner results we use and import</p>${tiles(ECOSYSTEM.tools)}</div>
    <div><p class="eco-label">Standards and frameworks we map to</p>${tiles(ECOSYSTEM.frameworks)}</div>
  </div>
  <p class="eco-note">Names are shown to describe compatibility, not partnerships.</p>
</div></section>

${section(`${sectionHead({ kicker: 'The challenge', title: 'Cybersecurity has become hard to see and harder to prove', lead: 'Most businesses are not short of security tools. They are short of clarity.', center: true, id: 'ch-h' })}
${grid(CHALLENGES.map(([ic, t, x], i) => `<article class="card challenge" data-reveal style="--i:${i}"><span class="card-ico warn">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`), 4)}`, { label: 'ch-h', cls: 'tint' })}

${section(`<div class="split">
  <div>${sectionHead({ kicker: 'Our unified platform', title: 'Everything you need to know about your security, in one view', lead: 'Your score, your risks, your assets, your tests and your progress, explained in language your whole team understands.', id: 'up-h' })}
  ${checkList(['One list of risks from every scanner and every analyst', 'Ranked by real-world danger, not just severity', 'Fix steps, owners, deadlines and one-click retests', 'Reports and evidence for leadership and auditors'])}
  <div class="actions">${btn('/platform/', 'See the platform')}${btn('/sample-report/', 'See a sample report', 'secondary', '')}</div>
  <p class="tally"><b data-count="${counts.available}">${counts.available}</b> capabilities available today · <b>${counts.integration}</b> through integrations · <b>${counts.planned}</b> planned</p></div>
  <div data-reveal data-tilt>${dashboardMock()}</div>
</div>`, { label: 'up-h' })}

${section(`${sectionHead({ kicker: 'What we protect', title: 'Every place your business can be attacked', center: true, id: 'wp-h' })}${protectTabs}`, { label: 'wp-h', cls: 'tint' })}

${section(`${sectionHead({ kicker: 'Core security solutions', title: 'Choose where to start, grow from there', lead: 'Each solution works on its own and shares one view of risk with the others.', center: true, id: 'cs-h' })}
${grid(core.map((m, i) => linkCard({ href: `/platform/${m.slug}/`, ic: m.icon, title: m.title, text: m.oneLine, impact: m.impact }, i)), 4)}
<div class="center-cta" data-reveal>${btn('/platform/', 'See all platform capabilities', 'secondary')}</div>`, { label: 'cs-h' })}

${section(`<div class="split rev">
  <div>${sectionHead({ kicker: 'AI-powered cybersecurity', title: 'AI that helps defend you, and security for the AI you build', lead: 'AI explains, prioritises and drafts fixes for our engineers. We also test your own chatbots, AI APIs, models and agents. A person approves every result.', id: 'ai-h' })}
  ${checkList(['Plain-language explanations of every risk', 'Fix suggestions your team approves', 'Prompt injection and AI data leakage testing', 'AI governance mapped to NIST AI RMF and ISO/IEC 42001'])}
  <div class="actions">${btn('/ai-security/', 'Explore the AI Security Center')}</div></div>
  <div data-reveal data-tilt>${chatMock(AI_CHAT)}</div>
</div>`, { label: 'ai-h', cls: 'tint ai-band' })}

${section(`${sectionHead({ kicker: 'Security services', title: 'Experts when you need them', lead: 'Authorised, scope-controlled testing and assessments, delivered through the same platform.', center: true, id: 'sv-h' })}
${grid(featuredServices.map((s, i) => linkCard({ href: `/services/${s.slug}/`, ic: s.icon, title: s.short, text: s.intro, status: s.status }, i)), 3)}
<div class="center-cta" data-reveal>${btn('/services/', 'View all 17 services', 'secondary')}</div>`, { label: 'sv-h' })}

${section(`${sectionHead({ kicker: 'Industry solutions', title: 'Built for the risks of your industry', center: true, id: 'in-h' })}
${grid(INDUSTRIES.map((d, i) => `<a class="card industry-card" href="/industries/${d.slug}/" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon(d.icon)}</span><h3>${esc(d.title)}</h3><p>${esc(d.lead)}</p><span class="more">Learn more ${icon('arrow')}</span></a>`), 3)}`, { label: 'in-h', cls: 'tint' })}

${section(`${sectionHead({ kicker: 'How it works', title: 'From first scan to proof it is fixed', center: true, id: 'hw-h' })}${steps(HOW_IT_WORKS)}`, { label: 'hw-h' })}

${section(`${sectionHead({ kicker: 'Why choose us', title: 'Security you can understand, and trust', center: true, id: 'wy-h' })}
${grid(WHY.map(([ic, t, x], i) => `<article class="card why-card" data-reveal style="--i:${i}"><span class="card-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`), 3)}
<ul class="stats" data-reveal aria-label="Platform facts">
  <li><b data-count="5">5</b><span>cloud platforms supported</span></li>
  <li><b data-count="6">6</b><span>access roles, checked on every request</span></li>
  <li><b data-count="${ECOSYSTEM.frameworks.length}">${ECOSYSTEM.frameworks.length}</b><span>standards and frameworks mapped</span></li>
  <li><b data-count="${SERVICES.length}">${SERVICES.length}</b><span>security services</span></li>
</ul>`, { label: 'wy-h', cls: 'tint' })}

${section(`${sectionHead({ kicker: 'Security insights', title: 'Resources to help you decide', center: true, id: 'rs-h' })}
${grid([...ARTICLES.map((a, i) => linkCard({ href: `/blog/${a.slug}/`, ic: a.icon, title: a.title, text: a.summary }, i)), linkCard({ href: '/sample-report/', ic: 'award', title: 'Sample security report', text: 'See how findings are explained: plain language first, technical details for engineers.' }, 3)], 4)}`, { label: 'rs-h' })}

${section(`${sectionHead({ kicker: 'Plans and pricing', title: 'Simple plans in INR or USD', lead: 'From ₹1,999 to ₹11,999 a month. Every plan includes ownership proof, signed scopes, the emergency stop and analyst-reviewed findings.', center: true, id: 'pl-h' })}${plansBlock({ level: 'h3' })}<div class="center-cta" data-reveal>${btn('/pricing/', 'Compare plans in detail', 'secondary')}</div>`, { label: 'pl-h', cls: 'tint', id: 'plans' })}
${faq(HOME_FAQ)}
${ctaBand()}`;
  return { path: '/', title: 'One platform. Complete cybersecurity. Total visibility.', description: 'Unified cybersecurity for applications, APIs, cloud, networks, identities and AI: discover risks, prioritise threats, simplify compliance and prove every fix.', body, faq: HOME_FAQ };
}

/* ---------- Platform ---------- */
export function platformOverview() {
  const counts = countStatus(allFeatures);
  const groups = MODULE_GROUPS.map((g) => `<div class="group" data-reveal><h3 class="group-title">${esc(g.title)}</h3>${grid(MODULES.filter((m) => m.group === g.id).map((m, i) => linkCard({ href: `/platform/${m.slug}/`, ic: m.icon, title: m.title, text: m.oneLine, impact: m.impact }, i)), 4)}</div>`).join('');
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/platform/', 'Platform']], kicker: 'The platform', title: 'One platform for your <span class="grad">entire security posture</span>', lead: 'Discover what you expose, test it safely, fix what matters and prove it, across applications, APIs, cloud, networks, identities and AI.', ctas: [btn('/pricing/', 'See plans and pricing'), btn('/login/', 'Login', 'secondary', '')], visual: dashboardMock() })}
${section(`<ul class="stats compact" data-reveal aria-label="Capabilities by status"><li><b data-count="${counts.available}">${counts.available}</b><span>${badge('available')} capabilities available today</span></li><li><b>${counts.integration}</b><span>${badge('integration')} through integrations</span></li><li><b>${counts.planned}</b><span>${badge('planned')} on the roadmap</span></li></ul>${statusLegend()}`, { cls: 'tight' })}
${section(`${sectionHead({ kicker: 'Capabilities', title: 'Everything the platform covers', center: true, id: 'cap-h' })}${groups}
<div class="group" data-reveal><h3 class="group-title">AI Security Center</h3>${grid([linkCard({ href: '/ai-security/', ic: 'sparkle', title: 'AI Security Center', text: 'AI that helps defend you, and security for the AI you build.', impact: 'Use AI safely and securely.' }, 0), linkCard({ href: '/ai-security/governance/', ic: 'layers', title: 'AI Governance', text: 'Inventory, risk register and approvals for AI systems.' }, 1), linkCard({ href: '/ai-security/red-teaming/', ic: 'alert', title: 'AI Red Teaming', text: 'Controlled, authorised attacks on your AI systems.' }, 2)], 3)}</div>`, { label: 'cap-h' })}
${section(`${sectionHead({ kicker: 'How it works', title: 'Six steps, one platform', center: true, id: 'hw-h' })}${steps(HOW_IT_WORKS)}`, { label: 'hw-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: '/platform/', title: 'Platform overview', description: 'Every capability of the unified cybersecurity platform: attack surface, vulnerabilities, applications, APIs, cloud, networks, identities, compliance and AI.', body };
}

export function modulePage(m) {
  const ex = m.example ? EXAMPLES[m.example] : null;
  const related = m.services.map(serviceBySlug).filter(Boolean);
  const visual = `<div class="module-art" aria-hidden="true"><span class="module-art-ico">${icon(m.icon)}</span><ul>${m.features.slice(0, 4).map(([t]) => `<li>${icon('check')}${esc(t)}</li>`).join('')}</ul></div>`;
  const extras = m.clouds ? `<div class="pill-row" data-reveal><p class="eco-label">Supported clouds</p>${tiles(m.clouds, 'tiles-strong')}</div>` : m.frameworks ? `<div class="pill-row" data-reveal><p class="eco-label">Frameworks we map to</p>${tiles(m.frameworks, 'tiles-strong')}</div>` : '';
  const faqItems = [...m.faq];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/platform/', 'Platform'], [`/platform/${m.slug}/`, m.title]], kicker: m.title, title: esc(m.headline), lead: m.lead, ctas: [btn('/consultation/', 'Book a Consultation'), btn('/pricing/', 'See plans', 'secondary', '')], visual })}
${section(`${sectionHead({ kicker: 'The problem', title: 'Why this matters', id: 'pr-h' })}${grid(m.problems.map((p, i) => `<article class="card challenge" data-reveal style="--i:${i}"><span class="card-ico warn">${icon('alert')}</span><p>${esc(p)}</p></article>`), 3)}`, { label: 'pr-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'The solution', title: 'How we help', lead: m.oneLine, id: 'hh-h' })}${extras}${statusLegend()}${grid(m.features.map((f, i) => featureCard(f, f[2] === 'planned' ? 'clock' : f[2] === 'integration' ? 'link' : 'check', i)), 3)}`, { label: 'hh-h' })}
${ex ? section(`<div class="split">${sectionHead({ kicker: 'Explained simply', title: 'What a finding looks like', lead: 'Every issue is explained for business owners first. Engineers open the technical details.', id: 'ex-h' })}${finding(ex)}</div>`, { label: 'ex-h', cls: 'tint' }) : ''}
${section(`<div class="split">${sectionHead({ kicker: 'Business benefit', title: 'What you get', id: 'bb-h' })}<div data-reveal>${checkList(m.benefits, 'big')}</div></div>`, { label: 'bb-h' })}
${related.length ? section(`${sectionHead({ kicker: 'Related services', title: 'Need experts to run it for you?', center: true, id: 'rs-h' })}${grid(related.map((s, i) => linkCard({ href: `/services/${s.slug}/`, ic: s.icon, title: s.short, text: s.intro, status: s.status }, i)), 3)}`, { label: 'rs-h', cls: 'tint' }) : ''}
${faq(faqItems)}
${ctaBand()}`;
  return { path: `/platform/${m.slug}/`, title: m.title, description: `${m.title}: ${m.lead}`.slice(0, 300), body, faq: faqItems };
}
