import { AI_CHAT, AI_FRAMEWORKS, AI_GUARDRAILS, AI_PAGES, AI_PROVIDERS, AI_SECTIONS } from '../data/ai.mjs';
import { ARTICLES, HOW_IT_WORKS, INDUSTRIES, PLANS, PRICING_FAQ, SOLUTIONS } from '../data/content.mjs';
import { EXAMPLES, MODULES } from '../data/modules.mjs';
import { SERVICES, SERVICE_GROUPS, SHARED_FAQ, STEPS } from '../data/services.mjs';
import { SITE } from '../data/site.mjs';
import { badge, browserFrame, btn, chatMock, checkList, ctaBand, faq, featureCard, finding, grid, linkCard, pageHero, plansBlock, section, sectionHead, statusLegend, steps, tiles } from './components.mjs';
import { icon } from './icons.mjs';
import { esc, LOGO_PATHS } from './layout.mjs';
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
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/ai-security/', 'AI Security']], kicker: 'AI Security Center', title: 'AI that defends you. <span class="grad">Security for the AI you build.</span>', lead: 'AI is part of the platform, not bolted on. It helps engineers investigate and fix faster, and we assess your own LLM applications, AI APIs, models and agents. People approve every result.', ctas: [btn('/consultation/?service=ai-llm-security-assessment', 'Book an AI Security Consultation'), btn('/services/ai-llm-security-assessment/', 'AI and LLM assessment', 'secondary', '')], visual: chatMock(AI_CHAT), cls: 'ai-hero' })}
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
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/ai-security/', 'AI Security'], [`/${p.slug}/`, p.title]], kicker: p.title, title: esc(p.headline), lead: p.lead, ctas: [btn(`/consultation/?service=${service}`, 'Book an AI Security Consultation'), btn('/ai-security/', 'AI Security Center', 'secondary', '')], visual: `<div class="module-art" aria-hidden="true"><span class="module-art-ico">${icon(p.icon)}</span><ul>${p.benefits.map((b) => `<li>${icon('check')}${esc(b)}</li>`).join('')}</ul></div>` })}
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
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/industries/', 'Industries'], [`/industries/${d.slug}/`, d.title]], kicker: 'Industry solution', title: esc(d.title), lead: d.lead, ctas: [btn('/consultation/', 'Book a Consultation')], visual: `<div class="module-art" aria-hidden="true"><span class="module-art-ico">${icon(d.icon)}</span><ul>${d.challenges.map((c) => `<li>${icon('alert')}${esc(c)}</li>`).join('')}</ul></div>` })}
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
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources'], ['/sample-report/', 'Sample report']], kicker: 'Sample report', title: 'Security results <span class="grad">anyone can understand</span>', lead: 'Every finding answers six questions in plain language. Engineers open the technical details. All names and data below are fictional.', ctas: [btn('/pricing/', 'See plans and pricing')] })}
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
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/pricing/', 'Pricing']], kicker: 'Pricing', title: 'Simple plans. <span class="grad">No surprise invoices.</span>', lead: 'Every plan includes ownership proof, signed scopes, the emergency stop and findings reviewed by an analyst. No free plan and no free trial.' })}
<section class="section tight"><div class="container">${plansBlock()}</div></section>
${faq(PRICING_FAQ)}
${ctaBand({ primary: ['/contact/', 'Talk to Sales'] })}`;
  return { path: '/pricing/', title: 'Pricing', description: 'Four cybersecurity plans from ₹1,999 to ₹11,999 a month, shown in INR or USD, with monthly or annual billing.', body, faq: PRICING_FAQ };
}

export function aboutPage() {
  const questions = [['radar', 'Are we exposed?', 'Every domain, app, API, cloud account and server you run, in one view.'], ['refresh', 'Are we fixing it?', 'Owners, deadlines and retests that confirm each fix.'], ['award', 'Can we prove it?', 'Reports, compliance mapping and a certificate anyone can verify.']];
  const visual = `<div class="about-visual" aria-hidden="true"><p class="eyebrow">The three questions we answer</p>${questions.map(([ic, q, a], i) => `<div class="aq" style="--k:${i}"><span class="card-ico">${icon(ic)}</span><div><b>${esc(q)}</b><span>${esc(a)}</span></div></div>`).join('')}</div>`;
  const pillars = [
    ['layers', 'A unified platform', 'One place to discover, test, prioritise, fix and prove security across applications, APIs, cloud, networks and identities.', [['/platform/', 'Explore the platform']]],
    ['users', 'Expert security services', 'Security engineers who run authorised penetration tests and assessments, and review every finding before you see it.', [['/services/', 'See our services']]],
    ['sparkle', 'AI security', 'AI that helps our engineers explain and fix faster, and security testing for the AI systems your business builds.', [['/ai-security/', 'Visit the AI Security Center']]],
  ];
  const values = [
    ['eye', 'Clarity', 'Security explained so anyone in your business can act on it, with technical depth for the people who need it.'],
    ['shieldCheck', 'Safety', 'Authorised, scope-controlled and non-destructive testing. Your emergency contact can stop everything at once.'],
    ['users', 'Accountability', 'A second person reviews every finding and approves every intrusive test and every AI result.'],
    ['check', 'Honesty', 'We label what is available today and what is planned. No invented customers, numbers or certifications.'],
    ['lock', 'Privacy', 'Isolated client workspaces, the data region you choose, and your data never used to train AI models.'],
    ['link', 'Partnership', 'We work alongside your team, in your tools and your language, until each fix is verified.'],
  ];
  const audiences = [
    ['briefcase', 'Business owners and CEOs', 'One honest answer to “how secure are we?”, in plain language.'],
    ['trend', 'CISOs and CTOs', 'Risk ranked by real-world danger, trends and board-ready reports.'],
    ['server', 'IT and security managers', 'One list of issues with owners, deadlines and retests.'],
    ['code', 'Developers and DevOps', 'Evidence and fix steps they can ship the same day.'],
    ['flag', 'Compliance and audit teams', 'Results mapped to the frameworks you answer to, with evidence.'],
    ['building', 'MSSPs and security partners', 'Many clients from one platform, each in an isolated workspace.'],
  ];
  const promises = ['We never test anything you have not proved you own', 'We never test outside the scope and window you sign', 'We never use destructive tests or exposed credentials', 'We never show you an unreviewed finding', 'We never use your data to train AI models', 'We never claim a certification we do not hold'];
  const facts = [[5, 'cloud platforms supported'], [MODULES.length, 'platform capability areas'], [SERVICES.length, 'security services'], [6, 'access roles, checked on every request']];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/about/', 'About us']], kicker: 'About us', title: 'We make enterprise cybersecurity <span class="grad">simple, visible and manageable</span>', lead: `${SITE.brand} combines one unified platform with expert security engineers, so businesses of every size can see their risks, fix what matters and prove it.`, ctas: [btn('/consultation/', 'Book a Consultation'), btn('/platform/', 'Explore the platform', 'secondary', '')], visual, cls: 'about-hero' })}
${section(`<div class="split about-story"><div>${sectionHead({ kicker: 'Our story', title: 'Security tools were never the problem. Clarity was.', id: 'st-h' })}<div class="prose" data-reveal><p>Most businesses already pay for scanners, consultants and dashboards. Yet when leadership asks whether the company is secure, nobody can give a clear answer.</p><p>Scanners produce thousands of alerts. Annual pentests are out of date a month later. Evidence for auditors is scattered across email and spreadsheets.</p><p>We built ${esc(SITE.brand)} to close that gap: one platform that sees everything you expose, engineers who test it safely, and plain-language results that turn into verified fixes.</p></div></div>
<blockquote class="about-quote" data-reveal><span class="aq-mark" aria-hidden="true">“</span><p>Security is not a scan. It is the whole journey from discovering a risk to proving it is fixed.</p><footer>Our guiding principle</footer></blockquote></div>`, { label: 'st-h' })}
${section(`${sectionHead({ kicker: 'What we do', title: 'One company, three ways to protect you', center: true, id: 'wd-h' })}<div class="grid g3">${pillars.map(([ic, t, x, links], i) => `<article class="card pillar" data-reveal style="--i:${i}"><span class="pillar-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p><div class="link-row">${links.map(([h, l]) => `<a class="text-link" href="${h}">${esc(l)} ${icon('arrow')}</a>`).join('')}</div></article>`).join('')}</div>
<ul class="stats" data-reveal aria-label="${esc(SITE.brand)} in numbers">${facts.map(([n, l]) => `<li><b data-count="${n}">${n}</b><span>${esc(l)}</span></li>`).join('')}</ul>`, { label: 'wd-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'What we value', title: 'How we work, every day', center: true, id: 'va-h' })}${grid(values.map(([ic, t, x], i) => `<article class="card why-card" data-reveal style="--i:${i}"><span class="card-ico">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></article>`), 3)}`, { label: 'va-h' })}
${section(`${sectionHead({ kicker: 'Our approach', title: 'From first scan to proof it is fixed', center: true, id: 'ap-h' })}${steps(HOW_IT_WORKS)}`, { label: 'ap-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'Who we work with', title: 'Built for everyone who owns security', lead: 'The same results, presented for the people who fund, run, fix and audit security.', center: true, id: 'ww-h' })}${grid(audiences.map(([ic, t, x], i) => `<article class="card audience" data-reveal style="--i:${i}"><span class="card-ico">${icon(ic)}</span><div><h3>${esc(t)}</h3><p>${esc(x)}</p></div></article>`), 3)}
<div class="pill-row center about-ind" data-reveal><p class="eco-label">Industries we serve</p><ul class="tiles tiles-strong">${INDUSTRIES.map((d) => `<li><a href="/industries/${d.slug}/">${esc(d.title)}</a></li>`).join('')}</ul></div>`, { label: 'ww-h' })}
${section(`<div class="split">${sectionHead({ kicker: 'Our commitments', title: 'Promises we build into the platform', lead: 'Not policies on paper: each one is enforced in the product and recorded in the audit log.', id: 'cm-h' })}<div data-reveal><ul class="promises">${promises.map((x, i) => `<li style="--k:${i}">${icon('shieldCheck')}<span>${esc(x)}</span></li>`).join('')}</ul><a class="text-link" href="/trust/">Read our trust and security approach ${icon('arrow')}</a></div></div>`, { label: 'cm-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'Work with us', title: 'Let us start a conversation', center: true, id: 'wu-h' })}${grid([
    linkCard({ href: '/consultation/', ic: 'shieldCheck', title: 'Become a client', text: 'Tell us what you need to protect. A security expert replies within one business day.' }, 0),
    linkCard({ href: '/contact/', ic: 'building', title: 'Partner with us', text: 'MSSPs and consultancies can run their clients on the platform.' }, 1),
    linkCard({ href: '/trust/#disclosure', ic: 'bug', title: 'Report a vulnerability', text: 'Found an issue in our website or platform? Tell us responsibly.' }, 2),
  ], 3)}<p class="muted small center about-note">Company registration, leadership and office details will be added here once confirmed.</p>`, { label: 'wu-h' })}
${ctaBand()}`;
  return { path: '/about/', title: 'About us', description: `${SITE.brand} makes enterprise cybersecurity simple, visible and manageable, with one unified platform, expert security engineers and AI security.`, body };
}

const contactAside = () => `<aside class="contact-aside" data-reveal>
  <div class="card"><span class="card-ico">${icon('mail')}</span><h2 class="h3">Email</h2><p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p><p class="muted small">Sales: <a href="mailto:${esc(SITE.salesEmail)}">${esc(SITE.salesEmail)}</a></p></div>
  <div class="card"><span class="card-ico">${icon('shieldCheck')}</span><h2 class="h3">Found a vulnerability?</h2><p><a href="/trust/#disclosure">Responsible disclosure</a></p></div>
  <div class="card"><span class="card-ico">${icon('clock')}</span><h2 class="h3">Response time</h2><p>Within one business day.</p></div>
</aside>`;

const formPage = (path, title, description, heroTitle, lead, type) => ({ path, title, description, body: `${pageHero({ crumbs: [['/', 'Home'], [path, title]], kicker: title, title: heroTitle, lead })}
<section class="section"><div class="container form-layout">${leadForm(type)}${contactAside()}</div></section>` });

export const contactPage = () => formPage('/contact/', 'Contact', 'Contact the sales team about plans, pricing, partnerships or references.', 'Talk to <span class="grad">our team</span>', 'Questions about plans, pricing or partnerships. We reply within one business day.', 'sales');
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

/* ---------- Login ---------- */
const GOOGLE_G = '<svg class="sso-logo" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>';
const MS_LOGO = '<svg class="sso-logo" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="10.5" height="10.5" fill="#F25022"/><rect x="12.5" y="1" width="10.5" height="10.5" fill="#7FBA00"/><rect x="1" y="12.5" width="10.5" height="10.5" fill="#00A4EF"/><rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#FFB900"/></svg>';

export function loginPage() {
  const perks = [['layers', 'One view of every risk', 'Applications, APIs, cloud, networks and AI in one dashboard.'], ['shieldCheck', 'Findings you can trust', 'Every issue reviewed by an analyst before you see it.'], ['refresh', 'Fix and prove it', 'Owners, deadlines and one-click retests.']];
  const body = `<section class="login" aria-labelledby="login-h">
  <div class="hero-bg" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="container login-grid">
    <aside class="login-brand" data-reveal>
      <span class="login-mark" aria-hidden="true"><svg viewBox="0 0 24 24">${LOGO_PATHS}</svg></span>
      <p class="eyebrow">Customer portal</p>
      <h2>Your security, <span class="grad">in one place.</span></h2>
      <ul class="login-perks">${perks.map(([ic, t, x], i) => `<li style="--k:${i}"><span class="card-ico">${icon(ic)}</span><span><b>${esc(t)}</b><small>${esc(x)}</small></span></li>`).join('')}</ul>
      <div class="login-chips" aria-hidden="true"><span>${icon('alert')}Risk found · Public storage bucket</span><span>${icon('shieldCheck')}Fixed and verified · Retest passed</span></div>
    </aside>
    <div class="login-card card" data-reveal style="--i:1">
      <h1 id="login-h">Sign in to ${esc(SITE.brand)}</h1>
      <p class="muted">Welcome back. Choose how your organisation signs in.</p>
      <div class="sso-list" role="group" aria-label="Sign-in options">
        <button type="button" class="sso-btn" data-sso="google">${GOOGLE_G}<span>Continue with Google</span></button>
        <button type="button" class="sso-btn" data-sso="microsoft">${MS_LOGO}<span>Continue with Microsoft</span></button>
        <button type="button" class="sso-btn" data-sso-toggle aria-expanded="false" aria-controls="sso-org">${icon('key', 'sso-logo')}<span>Continue with single sign-on</span>${icon('chevron', 'chev')}</button>
      </div>
      <form class="sso-org" id="sso-org" data-sso-form novalidate hidden>
        <label for="sso-domain">Work email or company domain</label>
        <div class="login-row"><input id="sso-domain" name="domain" autocomplete="email" placeholder="you@company.com" required aria-describedby="sso-domain-err sso-help"><button class="btn btn-primary" type="submit">Continue</button></div>
        <p class="field-err" id="sso-domain-err"></p>
        <p class="hint" id="sso-help">Okta, Microsoft Entra ID, OneLogin, JumpCloud or any SAML 2.0 or OpenID Connect provider your administrator has set up.</p>
      </form>
      <div class="login-or"><span>or sign in with email</span></div>
      <form class="login-email" data-login-form novalidate>
        <label for="login-email">Work email</label>
        <input id="login-email" name="email" type="email" autocomplete="username" placeholder="you@company.com" required aria-describedby="login-email-err login-next">
        <p class="field-err" id="login-email-err"></p>
        <button class="btn btn-primary btn-block" type="submit">Continue${icon('arrow', 'btn-ico')}</button>
        <p class="hint" id="login-next">Next, you enter your password and verification code on the secure portal. This website never sees your password.</p>
      </form>
      <p class="form-status" role="status" aria-live="polite" data-login-status></p>
      <div class="login-links"><button type="button" class="link-btn" data-forgot>Forgot your password?</button><a href="/trust/">How we protect your account</a></div>
      <p class="login-tip">${icon('lock')}<span>We never ask for your password or verification code by email, chat or phone.</span></p>
      <p class="login-new">New to ${esc(SITE.brand)}? <a href="/pricing/">See plans and pricing</a></p>
      <noscript><p class="form-status info">Sign-in needs JavaScript. Please turn it on, or open the portal link from your onboarding email.</p></noscript>
    </div>
  </div>
</section>`;
  return { path: '/login/', title: 'Login', description: `Sign in to the ${SITE.brand} customer portal with Google, Microsoft, single sign-on (SAML or OIDC) or your work email.`, body };
}
