import { AI_CHAT, AI_FRAMEWORKS, AI_GUARDRAILS, AI_PAGES, AI_PROVIDERS, AI_SECTIONS } from '../data/ai.mjs';
import { ARTICLES, INDUSTRIES, PLANS, PRICING_FAQ, SOLUTIONS } from '../data/content.mjs';
import { EXAMPLES, MODULES } from '../data/modules.mjs';
import { SERVICES, SERVICE_GROUPS, SHARED_FAQ, STEPS } from '../data/services.mjs';
import { SITE } from '../data/site.mjs';
import { badge, browserFrame, btn, chatMock, checkList, ctaBand, faq, featureCard, finding, grid, linkCard, pageHero, section, sectionHead, statusLegend, steps, tiles } from './components.mjs';
import { icon } from './icons.mjs';
import { esc } from './layout.mjs';
import { leadForm } from './pages.mjs';

const moduleBySlug = (s) => MODULES.find((m) => m.slug === s);
const serviceBySlug = (s) => SERVICES.find((x) => x.slug === s);
const aiSection = (id) => AI_SECTIONS.find((s) => s.id === id);
const featIcon = (st) => (st === 'planned' ? 'clock' : st === 'integration' ? 'link' : 'check');

/* ---------- AI Security ---------- */
const aiBlock = (s) => section(`<div class="ai-head" data-reveal><span class="ai-letter">${s.letter}</span><span class="card-ico">${icon(s.icon)}</span><div><h2 id="ai-${s.id}-h">${esc(s.title)}</h2><p class="lead">${esc(s.lead)}</p></div></div>${grid(s.features.map((f, i) => featureCard(f, featIcon(f[2]), i)), 3)}`, { id: s.id, label: `ai-${s.id}-h` });

export function aiPage() {
  const pillars = [
    ['sparkle', 'AI for cybersecurity', 'AI works beside our security engineers. It explains, prioritises and drafts fixes, and a person approves every result.', AI_SECTIONS.filter((s) => s.side === 'platform')],
    ['shield', 'Security for your AI', 'Your chatbots, AI APIs, models, agents and AI data are new attack surface. We find them, test them and help you govern them.', AI_SECTIONS.filter((s) => s.side === 'yours')],
  ];
  const providerRows = AI_PROVIDERS.map(([n, t, s]) => `<li class="provider" data-reveal><b>${esc(n)}</b><span>${esc(t)}</span>${badge(s)}</li>`).join('');
  const arch = [['AI Security Center', 'Assistant, analysis, assessments and dashboards in the portal'], ['AI gateway and router', 'One gateway for every provider: routing per task, fallback, limits and redaction'], ['Task processor', 'Versioned prompts and checked outputs for each security task'], ['Context and retrieval', 'Tenant-aware knowledge: only what the requesting person may see'], ['Approval and audit', 'A person approves every result; every AI request is recorded'], ['Findings, tickets and reports', 'Approved output joins the same list as every scanner']];
  const faqItems = [['Do you send our data to AI providers?', 'Only if your policy allows it. You can require private or self-hosted models, or switch AI off for your workspace.'], ['Can AI change our systems?', 'No. AI suggests; a person approves. Nothing is applied to production automatically.'], ['Do you test third-party AI services?', 'No. AI security testing covers only your own AI systems listed in your signed scope.'], ['What is available today?', 'AI finding summaries and fix drafts verified by an analyst, and connections to Claude, AWS Bedrock, Google Vertex AI, Azure AI Foundry and OpenAI-compatible providers. Everything marked Planned is on the roadmap.']];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/ai-security/', 'AI Security']], kicker: 'AI Security Center', title: 'AI that defends you. <span class="grad">Security for the AI you build.</span>', lead: 'AI is part of the platform, not bolted on. It helps engineers investigate and fix faster, and we assess your own LLM applications, AI APIs, models and agents. People approve every result.', ctas: [btn('/consultation/?service=ai-llm-security-assessment', 'Talk to an AI Security Expert'), btn('/services/ai-llm-security-assessment/', 'AI and LLM assessment', 'secondary', '')], visual: chatMock(AI_CHAT), cls: 'ai-hero' })}
${section(`${sectionHead({ kicker: 'Two sides of AI security', title: 'Use AI to defend. Defend the AI you use.', center: true, id: 'pl-h' })}
<div class="grid g2">${pillars.map(([ic, t, x, secs], i) => `<article class="card pillar" data-reveal style="--i:${i}"><span class="pillar-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p><ul class="pillar-links">${secs.map((s) => `<li><a href="#${s.id}">${icon('arrow')}${esc(s.title)}</a></li>`).join('')}</ul></article>`).join('')}</div>${statusLegend()}`, { label: 'pl-h', cls: 'tint' })}
${AI_SECTIONS.map(aiBlock).join('')}
${section(`<div class="split">${sectionHead({ kicker: 'Providers', title: 'Bring the AI provider you trust', lead: 'Connections marked Integration work through the platform’s AI layer today; the operator chooses the provider. Others are planned.', id: 'pv-h' })}<ul class="providers">${providerRows}</ul></div>`, { label: 'pv-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'Architecture', title: 'Every AI request takes the same safe path', center: true, id: 'ar-h' })}<ol class="layers">${arch.map(([t, x], i) => `<li data-reveal style="--i:${i}"><span class="layer-num">${String(i + 1).padStart(2, '0')}</span><div><b>${esc(t)}</b><span>${esc(x)}</span></div></li>`).join('')}</ol>`, { label: 'ar-h' })}
${section(`${sectionHead({ kicker: 'Guardrails', title: 'Powerful AI, under strict control', center: true, id: 'gr-h' })}${grid(AI_GUARDRAILS.map(([ic, t, x], i) => `<article class="card why-card" data-reveal style="--i:${i}"><span class="card-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`), 3)}<div class="pill-row center" data-reveal><p class="eco-label">AI frameworks we map to</p>${tiles(AI_FRAMEWORKS, 'tiles-strong')}</div>
<div class="center-cta" data-reveal>${btn('/ai-security/governance/', 'AI Governance', 'secondary')}${btn('/ai-security/red-teaming/', 'AI Red Teaming', 'secondary')}</div>`, { label: 'gr-h', cls: 'tint' })}
${faq(faqItems)}
${ctaBand({ title: 'Secure your AI, and let AI help secure you.', primary: ['/consultation/?service=ai-llm-security-assessment', 'Book an AI Security Consultation'] })}`;
  return { path: '/ai-security/', title: 'AI Security Center', description: 'AI-powered cybersecurity and security for your AI: LLM applications, AI APIs, models, agents, AI data, red teaming and AI governance.', body, faq: faqItems };
}

export function aiSubPage(key) {
  const p = AI_PAGES[key];
  const service = key === 'redTeaming' ? 'ai-red-teaming' : 'ai-llm-security-assessment';
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/ai-security/', 'AI Security'], [`/${p.slug}/`, p.title]], kicker: p.title, title: esc(p.headline), lead: p.lead, ctas: [btn(`/consultation/?service=${service}`, 'Talk to an AI Security Expert'), btn('/ai-security/', 'AI Security Center', 'secondary', '')], visual: `<div class="module-art" aria-hidden="true"><span class="module-art-ico">${icon(p.icon)}</span><ul>${p.benefits.map((b) => `<li>${icon('check')}${esc(b)}</li>`).join('')}</ul></div>` })}
${section(`${sectionHead({ kicker: 'The problem', title: 'Why this matters', id: 'pr-h' })}${grid(p.problems.map((x, i) => `<article class="card challenge" data-reveal style="--i:${i}"><span class="card-ico warn">${icon('alert')}</span><p>${esc(x)}</p></article>`), 3)}${statusLegend()}`, { label: 'pr-h', cls: 'tint' })}
${p.sections.map((id) => aiBlock(aiSection(id))).join('')}
${key === 'governance' ? section(`<div class="pill-row center" data-reveal><p class="eco-label">Frameworks</p>${tiles(AI_FRAMEWORKS, 'tiles-strong')}</div>`, { cls: 'tight' }) : section(`${sectionHead({ kicker: 'How it works', title: 'Authorised, controlled and documented', center: true, id: 'hw-h' })}${steps([['Agree goals and limits', 'Which AI systems, which attacks, and the stop conditions.'], ['Sign the scope', 'Only your own AI endpoints, listed and signed.'], ['Controlled testing', 'Controlled test data in an isolated setup.'], ['Report and fix', 'Findings mapped to OWASP and MITRE ATLAS, with fixes.'], ['Regression', 'Safeguards re-tested on each release.']])}`, { label: 'hw-h' })}
${ctaBand({ primary: [`/consultation/?service=${service}`, 'Book an AI Security Consultation'] })}`;
  return { path: `/${p.slug}/`, title: p.title, description: p.lead, body };
}

/* ---------- Services ---------- */
export function servicesIndex() {
  const groups = SERVICE_GROUPS.map((g) => `<div class="group" data-reveal><h3 class="group-title">${esc(g.title)}</h3>${grid(SERVICES.filter((s) => s.group === g.id).map((s, i) => linkCard({ href: `/services/${s.slug}/`, ic: s.icon, title: s.title, text: s.intro, status: s.status }, i)), 3)}</div>`).join('');
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/services/', 'Services']], kicker: 'Security services', title: 'Expert security services, <span class="grad">always authorised and in scope</span>', lead: 'Penetration testing, cloud and AI assessments, compliance and response, delivered by security engineers through one platform.', ctas: [btn('/consultation/', 'Book a Security Consultation')] })}
${section(`${statusLegend()}${groups}`)}
${section(`${sectionHead({ kicker: 'How every engagement works', title: 'Safe by design, from first call to retest', center: true, id: 'hw-h' })}${steps(STEPS)}`, { label: 'hw-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: '/services/', title: 'Security services', description: 'VAPT, web, API, mobile, cloud, network and AI security testing, compliance assessments, SOC and incident response. Always authorised and scope-controlled.', body };
}

export function servicePage(s) {
  const mod = s.module ? moduleBySlug(s.module) : null;
  const faqItems = [...s.faq, ...SHARED_FAQ];
  const cta = `/consultation/?service=${s.slug}`;
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/services/', 'Services'], [`/services/${s.slug}/`, s.short]], kicker: 'Security service', title: esc(s.title), lead: s.intro, ctas: [btn(cta, 'Book a Consultation'), mod ? btn(`/platform/${mod.slug}/`, `See ${mod.title}`, 'secondary', '') : s.aiLink ? btn(s.aiLink, 'See the AI Security Center', 'secondary', '') : ''], visual: `<div class="module-art" aria-hidden="true"><span class="module-art-ico">${icon(s.icon)}</span><p class="module-art-status">${badge(s.status)} ${s.status === 'available' ? 'Offered today' : 'Planned service'}</p><ul>${s.deliverables.slice(0, 4).map((d) => `<li>${icon('check')}${esc(d)}</li>`).join('')}</ul></div>` })}
${section(`<div class="split">${sectionHead({ kicker: 'The business problem', title: 'Why companies ask for it', id: 'bp-h' })}<p class="lead" data-reveal>${esc(s.problem)}</p></div>`, { label: 'bp-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'What we assess', title: 'In scope for this service', id: 'wa-h' })}<div data-reveal>${checkList(s.assess, 'cols')}</div>`, { label: 'wa-h' })}
${section(`${sectionHead({ kicker: 'How the service works', title: 'Authorised and scope-controlled at every step', center: true, id: 'hw-h' })}${steps(STEPS)}`, { label: 'hw-h', cls: 'tint' })}
${section(`<div class="grid g2"><div class="card" data-reveal><span class="card-ico">${icon('doc')}</span><h2 class="h3" id="dl-h">What you receive</h2>${checkList(s.deliverables)}</div><div class="card" data-reveal style="--i:1"><span class="card-ico">${icon('trend')}</span><h2 class="h3">Business benefits</h2>${checkList(s.benefits)}</div></div>`, { label: 'dl-h' })}
${faq(faqItems)}
${ctaBand({ title: `Talk to us about ${s.short}.`, text: 'Tell us what you need to protect. A security expert replies within one business day.', primary: [cta, 'Book a Consultation'] })}`;
  return { path: `/services/${s.slug}/`, title: s.title, description: `${s.title}: ${s.intro}`.slice(0, 300), body, faq: faqItems };
}

/* ---------- Industries and solutions ---------- */
export function industriesIndex() {
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/industries/', 'Industries']], kicker: 'Industries', title: 'Security for the way <span class="grad">your industry works</span>', lead: 'Every industry faces different attackers, regulators and systems. We start from yours.', ctas: [btn('/consultation/', 'Book a Security Consultation')] })}
${section(grid(INDUSTRIES.map((d, i) => `<a class="card industry-card" href="/industries/${d.slug}/" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon(d.icon)}</span><h3>${esc(d.title)}</h3><p>${esc(d.lead)}</p><span class="more">Learn more ${icon('arrow')}</span></a>`), 3))}
${ctaBand()}`;
  return { path: '/industries/', title: 'Industries', description: 'Cybersecurity for banking, FinTech, healthcare, SaaS, e-commerce, government, education, manufacturing and enterprise cloud businesses.', body };
}

export function industryPage(d) {
  const help = d.help.map(([slug, kind], i) => {
    if (kind === 'service') { const s = serviceBySlug(slug); return linkCard({ href: `/services/${s.slug}/`, ic: s.icon, title: s.short, text: s.intro, status: s.status }, i); }
    if (kind === 'ai') return linkCard({ href: '/ai-security/', ic: 'sparkle', title: 'AI Security Center', text: 'AI-powered security and security for your AI systems.' }, i);
    const m = moduleBySlug(slug); return linkCard({ href: `/platform/${m.slug}/`, ic: m.icon, title: m.title, text: m.oneLine, impact: m.impact }, i);
  });
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/industries/', 'Industries'], [`/industries/${d.slug}/`, d.title]], kicker: 'Industry solution', title: esc(d.title), lead: d.lead, ctas: [btn('/consultation/', 'Talk to a Security Expert')], visual: `<div class="module-art" aria-hidden="true"><span class="module-art-ico">${icon(d.icon)}</span><ul>${d.challenges.map((c) => `<li>${icon('alert')}${esc(c)}</li>`).join('')}</ul></div>` })}
${section(`${sectionHead({ kicker: 'Your challenges', title: 'What we hear most often', id: 'ch-h' })}${grid(d.challenges.map((c, i) => `<article class="card challenge" data-reveal style="--i:${i}"><span class="card-ico warn">${icon('alert')}</span><p>${esc(c)}</p></article>`), 3)}`, { label: 'ch-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'How we help', title: 'Where to start', id: 'hh-h' })}${grid(help, 4)}`, { label: 'hh-h' })}
${section(`<div class="pill-row center" data-reveal><p class="eco-label">Frameworks we can map your results to</p>${tiles(d.frameworks, 'tiles-strong')}<p class="muted small">Mapping provides evidence for your audits. It is not a certification or a guarantee of compliance.</p></div>`, { cls: 'tint' })}
${ctaBand()}`;
  return { path: `/industries/${d.slug}/`, title: `Cybersecurity for ${d.title}`, description: `${d.title}: ${d.lead}`, body };
}

export function solutionsPage() {
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/solutions/', 'Solutions']], kicker: 'Solutions', title: 'Start with the problem <span class="grad">you need to solve</span>', lead: 'Pick a goal. Each solution combines the platform and our services, and grows with you.', ctas: [btn('/consultation/', 'Book a Security Consultation')] })}
${section(`<div class="solution-list">${SOLUTIONS.map((s, i) => `<article class="card solution" id="${s.slug}" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon(s.icon)}</span><div><h2 class="h3">${esc(s.title)}</h2><p>${esc(s.text)}</p><div class="link-row">${s.links.map(([h, l]) => `<a class="text-link" href="${h}">${esc(l)} ${icon('arrow')}</a>`).join('')}</div></div></article>`).join('')}</div>`)}
${section(`${sectionHead({ kicker: 'By industry', title: 'Or start from your industry', center: true, id: 'bi-h' })}${tiles(INDUSTRIES.map((d) => d.title), 'tiles-links')}<div class="center-cta">${btn('/industries/', 'See industry solutions', 'secondary')}</div>`, { label: 'bi-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: '/solutions/', title: 'Solutions', description: 'Cybersecurity solutions by goal: attack surface visibility, continuous testing, cloud security, audit readiness, AI security and MSSP operations.', body };
}

/* ---------- Resources ---------- */
export function resourcesPage() {
  const cards = [
    linkCard({ href: '/blog/', ic: 'book', title: 'Security blog', text: 'Plain-language guides for business and technical leaders.' }, 0),
    linkCard({ href: '/sample-report/', ic: 'award', title: 'Sample security report', text: 'How a finding is explained: business impact first, technical details on request.' }, 1),
    linkCard({ href: '/case-studies/', ic: 'briefcase', title: 'Case studies', text: 'Published only with client approval.' }, 2),
    linkCard({ href: '/trust/', ic: 'shieldCheck', title: 'Trust and security', text: 'How we protect your data and keep testing safe.' }, 3),
    linkCard({ href: '/pricing/', ic: 'card', title: 'Plans and pricing', text: 'Four plans in INR or USD.' }, 4),
    linkCard({ href: '/ai-security/', ic: 'sparkle', title: 'AI security guide', text: 'What changes when your business uses AI.' }, 5),
  ];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources']], kicker: 'Resources', title: 'Learn, compare and <span class="grad">decide with confidence</span>', lead: 'Guides, a sample report and how we keep your data and testing safe.' })}
${section(grid(cards, 3))}
${section(`${sectionHead({ kicker: 'Latest guides', title: 'From the security blog', center: true, id: 'lg-h' })}${grid(ARTICLES.map((a, i) => linkCard({ href: `/blog/${a.slug}/`, ic: a.icon, title: a.title, text: `${a.summary} ${a.minutes} min read.` }, i)), 3)}`, { label: 'lg-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: '/resources/', title: 'Resources', description: 'Cybersecurity guides, a sample security report, trust information and pricing.', body };
}

export function blogIndex() {
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources'], ['/blog/', 'Blog']], kicker: 'Security blog', title: 'Security, <span class="grad">explained simply</span>', lead: 'Short guides for business owners, CTOs and security teams.' })}
${section(grid(ARTICLES.map((a, i) => linkCard({ href: `/blog/${a.slug}/`, ic: a.icon, title: a.title, text: `${a.summary} ${a.minutes} min read.` }, i)), 3))}
${ctaBand()}`;
  return { path: '/blog/', title: 'Security blog', description: 'Plain-language cybersecurity guides: attack surface management, prompt injection, reading a penetration test report.', body };
}

export function articlePage(a) {
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/blog/', 'Blog'], [`/blog/${a.slug}/`, a.title]], kicker: `Guide · ${a.minutes} min read`, title: esc(a.title), lead: a.summary })}
<section class="section"><div class="container narrow"><article class="prose">${a.body.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}</article></div></section>
${ctaBand()}`;
  return { path: `/blog/${a.slug}/`, title: a.title, description: a.summary, body };
}

export function caseStudiesPage() {
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources'], ['/case-studies/', 'Case studies']], kicker: 'Case studies', title: 'Real results, <span class="grad">shared with permission</span>', lead: 'We publish case studies only with written approval from the client. None have been published yet.' })}
${section(`<div class="empty card" data-reveal><span class="card-ico">${icon('briefcase')}</span><h2 class="h3">Coming with client approval</h2><p>Until then, see how findings are explained in our sample report, or talk to us about references.</p><div class="actions">${btn('/sample-report/', 'See the sample report')}${btn('/contact/', 'Ask about references', 'secondary', '')}</div></div>`)}`;
  return { path: '/case-studies/', title: 'Case studies', description: 'Client case studies, published only with written client approval.', body };
}

export function sampleReportPage() {
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources'], ['/sample-report/', 'Sample report']], kicker: 'Sample report', title: 'Security results <span class="grad">anyone can understand</span>', lead: 'Every finding answers six questions in plain language. Engineers open the technical details. All names and data below are fictional.', ctas: [btn('/demo/', 'Get a Demo')] })}
${section(`<div class="report-summary card" data-reveal><div><p class="eyebrow">Executive summary · Example Retail</p><h2 class="h3">Security score 72, up 14 points</h2><p>Three issues make up most of the current risk. Two were fixed and verified this month.</p></div><ul class="stats compact"><li><b>45</b><span>open issues</span></li><li><b>8</b><span>critical and high</span></li><li><b>86%</b><span>fixed on time</span></li></ul></div>`)}
${section(`<div class="stack">${['sqli', 'bola', 'bucket', 'exposedConfig'].map((k) => finding(EXAMPLES[k])).join('')}</div>`, { cls: 'tint' })}
${ctaBand({ title: 'Want a report like this for your business?' })}`;
  return { path: '/sample-report/', title: 'Sample security report', description: 'See how security findings are explained: what the issue is, why it matters, what could happen, what to fix and how to track it.', body };
}

/* ---------- Trust, pricing, company ---------- */
export function trustPage() {
  const rows = [
    ['fingerprint', 'Ownership before testing', 'No active test runs until you prove you own the asset.'],
    ['pen', 'Signed scope and window', 'Tests run only on the signed assets, in the signed dates and times.'],
    ['power', 'Emergency stop', 'Your emergency contact can stop all testing instantly.'],
    ['users', 'Separation of duties', 'Intrusive tests and reports need a second, senior person to approve.'],
    ['building', 'Isolated workspaces', 'Every client’s data, users and reports are kept apart and checked by automated tests.'],
    ['globe', 'Your data region', 'Choose where each client’s data is stored.'],
    ['doc', 'Tamper-evident activity log', 'Who did what, and when, in a hash-chained log you can export.'],
    ['sparkle', 'No AI training on your data', 'Your data is never used to train AI models. AI output is reviewed by people.'],
    ['lock', 'Secure development', 'Signed container images, dependency scanning and secrets kept out of code.'],
  ];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/trust/', 'Trust']], kicker: 'Trust and security', title: 'A security company <span class="grad">should be the safest one</span>', lead: 'How we keep testing safe, protect your data and handle vulnerability reports.' })}
${section(grid(rows.map(([ic, t, x], i) => `<article class="card why-card" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`), 3))}
${section(`<div class="grid g2"><div class="card" data-reveal><h2 class="h3">Certifications</h2><p>We do not claim certifications we do not hold. Our own certification plans will be listed here with their real status.</p><ul class="status-list"><li><span>ISO/IEC 27001</span><span class="badge badge-planned">Planned</span></li><li><span>SOC 2 Type II</span><span class="badge badge-planned">Planned</span></li></ul></div>
<div class="card" id="disclosure" data-reveal style="--i:1"><h2 class="h3">Responsible disclosure</h2><p>Found a vulnerability in our website or platform? Email <a href="mailto:${esc(SITE.securityEmail)}">${esc(SITE.securityEmail)}</a> with the details. Please give us reasonable time to fix it before sharing it publicly, and do not access other people’s data.</p></div></div>`, { cls: 'tint' })}
${faq([['Do you use credentials you find during testing?', 'Never. Exposed credentials are reported with redacted proof and never used.'], ['Who can see our findings?', 'Only the people in your workspace and the analysts assigned to it. Viewers never see drafts.']])}
${ctaBand()}`;
  return { path: '/trust/', title: 'Trust and security', description: 'How we keep security testing safe, protect client data and handle responsible disclosure.', body };
}

export function pricingPage() {
  const fmt = (n, c) => (c === 'INR' ? '₹' + n.toLocaleString('en-IN') : '$' + n);
  const cards = PLANS.map((p, i) => `<article class="card plan${p.popular ? ' popular' : ''}" data-reveal style="--i:${i}" aria-labelledby="plan-${p.id}">
    ${p.popular ? '<span class="plan-ribbon">Most popular</span>' : ''}
    <h2 class="h3" id="plan-${p.id}">${esc(p.name)}</h2><p class="muted">${esc(p.blurb)}</p>
    <p class="price"><b data-price data-inr-m="${fmt(p.inr[0], 'INR')}" data-inr-y="${fmt(p.inr[1], 'INR')}" data-usd-m="${fmt(p.usd[0], 'USD')}" data-usd-y="${fmt(p.usd[1], 'USD')}">${fmt(p.inr[0], 'INR')}</b><span data-price-note>per month</span></p>
    <a class="btn ${p.popular ? 'btn-primary' : 'btn-secondary'} btn-block" href="/contact/?plan=${p.id}">Choose ${esc(p.name)}<span class="sr-only"> plan</span></a>
    ${checkList(p.features)}
  </article>`).join('');
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/pricing/', 'Pricing']], kicker: 'Pricing', title: 'Simple plans. <span class="grad">No surprise invoices.</span>', lead: 'Every plan includes ownership proof, signed scopes, the emergency stop and findings reviewed by an analyst. No free plan and no free trial.' })}
<section class="section tight"><div class="container">
  <div class="price-controls" data-pricing>
    <div class="seg" role="group" aria-label="Currency"><button type="button" aria-pressed="true" data-currency="INR">₹ INR</button><button type="button" aria-pressed="false" data-currency="USD">$ USD</button></div>
    <div class="seg" role="group" aria-label="Billing"><button type="button" aria-pressed="true" data-billing="m">Monthly</button><button type="button" aria-pressed="false" data-billing="y">Annual <em>save 20%</em></button></div>
  </div>
  <p class="muted small center" data-tax-note>Prices in Indian rupees, excluding GST.</p>
  <p class="sr-only" role="status" aria-live="polite" data-price-status></p>
  <div class="grid g4 plans">${cards}</div>
</div></section>
${faq(PRICING_FAQ)}
${ctaBand({ primary: ['/contact/', 'Talk to Sales'] })}`;
  return { path: '/pricing/', title: 'Pricing', description: 'Four cybersecurity plans from ₹1,999 to ₹11,999 a month, shown in INR or USD, with monthly or annual billing.', body, faq: PRICING_FAQ };
}

export function aboutPage() {
  const values = [['eye', 'Clarity', 'Security explained so that anyone in your business can act on it.'], ['shieldCheck', 'Safety', 'Authorised, scope-controlled and non-destructive testing, always.'], ['users', 'Accountability', 'People review every finding and approve every AI result.'], ['lock', 'Respect for your data', 'Isolated workspaces, your chosen region and no AI training on your data.']];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/about/', 'About us']], kicker: 'About us', title: 'We make enterprise cybersecurity <span class="grad">simple, visible and manageable</span>', lead: 'We combine one unified platform with expert security engineers, so businesses of every size can see their risks, fix what matters and prove it.' })}
${section(`<div class="split"><div>${sectionHead({ kicker: 'Our mission', title: 'Security you can understand', id: 'mi-h' })}</div><div class="prose" data-reveal><p>Most businesses do not lack security tools. They lack a clear answer to three questions: are we exposed, are we fixing it, and can we prove it?</p><p>We built one platform that answers those questions across applications, APIs, cloud, networks, identities and AI, and we pair it with engineers who test safely and review every finding.</p><p class="muted small">Company history, leadership and office details will be added here once confirmed.</p></div></div>`, { label: 'mi-h' })}
${section(`${sectionHead({ kicker: 'What we value', title: 'How we work', center: true, id: 'va-h' })}${grid(values.map(([ic, t, x], i) => `<article class="card why-card" data-reveal style="--i:${i}"><span class="card-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`), 4)}`, { label: 'va-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: '/about/', title: 'About us', description: 'We make enterprise cybersecurity simple, visible and manageable, with one unified platform and expert security engineers.', body };
}

const contactAside = () => `<aside class="contact-aside" data-reveal>
  <div class="card"><span class="card-ico">${icon('mail')}</span><h2 class="h3">Email</h2><p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p><p class="muted small">Sales: <a href="mailto:${esc(SITE.salesEmail)}">${esc(SITE.salesEmail)}</a></p></div>
  <div class="card"><span class="card-ico">${icon('shieldCheck')}</span><h2 class="h3">Found a vulnerability?</h2><p><a href="/trust/#disclosure">Responsible disclosure</a></p></div>
  <div class="card"><span class="card-ico">${icon('clock')}</span><h2 class="h3">Response time</h2><p>Within one business day.</p></div>
</aside>`;

const formPage = (path, title, description, heroTitle, lead, type) => ({ path, title, description, body: `${pageHero({ crumbs: [['/', 'Home'], [path, title]], kicker: title, title: heroTitle, lead })}
<section class="section"><div class="container form-layout">${leadForm(type)}${contactAside()}</div></section>` });

export const contactPage = () => formPage('/contact/', 'Contact', 'Contact the sales team about plans, pricing, partnerships or references.', 'Talk to <span class="grad">our team</span>', 'Questions about plans, pricing or partnerships. We reply within one business day.', 'sales');
export const demoPage = () => formPage('/demo/', 'Request a demo', 'Request a demo of the unified cybersecurity platform with a security engineer.', 'See the platform <span class="grad">in action</span>', 'A security engineer walks you through the platform using examples close to your business.', 'demo');
export const consultationPage = () => formPage('/consultation/', 'Security consultation', 'Book a consultation with a security expert about your applications, cloud, networks or AI.', 'Talk to a <span class="grad">security expert</span>', 'Tell us what you need to protect, or which service you are interested in.', 'consultation');

/* ---------- Legal ---------- */
const legal = (path, title, description, sections) => ({ path, title, description, body: `${pageHero({ crumbs: [['/', 'Home'], [path, title]], kicker: 'Legal', title: esc(title), lead: 'Draft for review by legal counsel before the website is published.' })}
<section class="section"><div class="container narrow"><article class="prose">${sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}</article></div></section>` });

export const privacyPage = () => legal('/privacy/', 'Privacy policy', 'How this website collects and uses personal information.', [
  ['Who we are', `${SITE.brand} (company name and registered address to be confirmed) operates this website.`],
  ['What we collect', 'When you submit a form we collect the details you enter: name, business email, company, phone if given, industry, interested service and message. We do not use advertising or tracking cookies.'],
  ['Why we use it', 'Only to reply to your request and, if you agree, to contact you about it.'],
  ['How long we keep it', 'Requests are kept for up to 12 months unless you become a customer, then deleted.'],
  ['Your rights', `You can ask to see, correct or delete your information by emailing ${SITE.email}.`],
  ['Changes', 'We will update this page when this policy changes.'],
]);
export const termsPage = () => legal('/terms/', 'Terms and conditions', 'Terms and conditions for using this website, including our rule that no security testing happens without a signed agreement.', [
  ['Use of this website', 'This website describes our products and services. It does not create a contract.'],
  ['No security testing without authorisation', 'Security testing is only ever performed under a signed agreement and scope. Nothing on this website authorises testing of any system.'],
  ['Accuracy', 'Features marked Planned are under development and may change. Prices exclude taxes unless stated.'],
  ['Intellectual property', 'Content on this website belongs to the company unless stated otherwise.'],
  ['Contact', `Questions about these terms: ${SITE.email}.`],
]);
export function cookiesPage() {
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/cookies/', 'Cookie preferences']], kicker: 'Legal', title: 'Cookie preferences', lead: 'This website uses no advertising or tracking cookies.' })}
<section class="section"><div class="container narrow"><article class="prose">
<h2>What we store</h2><p>Only your light or dark theme choice, saved in your browser’s local storage so the site remembers it. It never leaves your device.</p>
<h2>Analytics</h2><p>No analytics are installed. If privacy-friendly, cookieless analytics are added later, this page will say so first.</p>
<h2>Clear your preference</h2><p>Remove the saved theme choice from this browser.</p>
<p><button class="btn btn-secondary" type="button" data-clear-prefs>Clear saved preferences</button></p><p class="form-status" role="status" aria-live="polite" data-clear-status></p>
</article></div></section>`;
  return { path: '/cookies/', title: 'Cookie preferences', description: 'This website uses no advertising or tracking cookies. Only your theme choice is stored, on your device.', body };
}
export function notFoundPage() {
  const body = `${pageHero({ kicker: 'Page not found', title: 'We could not find <span class="grad">that page</span>', lead: 'It may have moved. These links will get you back on track.', ctas: [btn('/', 'Go to the home page'), btn('/platform/', 'Explore the platform', 'secondary', '')] })}`;
  return { path: '/404.html', title: 'Page not found', description: 'The page you were looking for could not be found.', body, noindex: true, file: '404.html' };
}
