/**
 * Page templates for every page type except home, AI, about and login. Each follows the same rich
 * pattern: a hero summary card, facts, an insight card, the detail, how it works, who it is for,
 * safety promises, related links, FAQ and a call to action.
 */
import { ARTICLES, HOW_IT_WORKS, INDUSTRIES, PLANS, PRICING_FAQ, SOLUTIONS } from '../data/content.mjs';
import { EXAMPLES, MODULES, MODULE_GROUPS } from '../data/modules.mjs';
import { AUDIENCE_BY_GROUP, AUDIENCE_BY_SERVICE_GROUP, DISCLOSURE_STEPS, INDUSTRY_EXAMPLE, INDUSTRY_FAQ, MODULE_FAQ, NEXT_STEPS, PLAN_COMPARE, PLAN_INCLUDES, PRICING_EXTRA_FAQ, SAFETY_PROMISES, SAFETY_STEPS, SOLUTION_POINTS } from '../data/rich.mjs';
import { SERVICES, SERVICE_GROUPS, SHARED_FAQ, STEPS } from '../data/services.mjs';
import { SITE, STATUS } from '../data/site.mjs';
import { audienceGrid, badge, btn, checkList, compareTable, ctaBand, dashboardMock, faq, featureCard, finding, grid, heroCard, iconCards, linkCard, pageHero, plansBlock, promises, quoteCard, section, sectionHead, statStrip, statusLegend, steps, tiles } from './components.mjs';
import { icon } from './icons.mjs';
import { esc } from './layout.mjs';
import { leadForm } from './pages.mjs';

const moduleBySlug = (s) => MODULES.find((m) => m.slug === s);
const serviceBySlug = (s) => SERVICES.find((x) => x.slug === s);
const count = (list, st) => list.filter((f) => f[2] === st).length;
const featIcon = (st) => (st === 'planned' ? 'clock' : st === 'integration' ? 'link' : 'check');
const moduleCard = (m, i) => linkCard({ href: `/platform/${m.slug}/`, ic: m.icon, title: m.title, text: m.oneLine, impact: m.impact }, i);
const serviceCard = (s, i) => linkCard({ href: `/services/${s.slug}/`, ic: s.icon, title: s.short, text: s.intro, status: s.status }, i);

/** Split section: benefits or text on the left, safety promises on the right. */
const promiseSplit = (left, title = 'Safe by design, on every test') => section(`<div class="split">${left}<div data-reveal><p class="eyebrow">Our promises</p><h2 class="h3 promise-title">${esc(title)}</h2>${promises(SAFETY_PROMISES)}<a class="text-link" href="/trust/">How we keep testing safe ${icon('arrow')}</a></div></div>`, { cls: 'tint' });

/* ---------- Platform ---------- */
export function platformOverview() {
  const all = MODULES.flatMap((m) => m.features);
  const groups = MODULE_GROUPS.map((g) => `<div class="group" data-reveal><h3 class="group-title">${esc(g.title)}</h3>${grid(MODULES.filter((m) => m.group === g.id).map(moduleCard), 4)}</div>`).join('');
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/platform/', 'Platform']], kicker: 'The platform', title: 'One platform for your <span class="grad">entire security posture</span>', lead: 'Discover what you expose, test it safely, fix what matters and prove it, across applications, APIs, cloud, networks, identities and AI.', ctas: [btn('/pricing/', 'See plans and pricing'), btn('/login/', 'Login', 'secondary', '')], visual: dashboardMock() })}
${section(`${statStrip([[MODULES.length, 'capability areas'], [count(all, 'available'), 'capabilities available today'], [5, 'cloud platforms supported'], [6, 'access roles, checked on every request']], 'Platform facts')}${statusLegend()}`, { cls: 'tight' })}
${section(`${sectionHead({ kicker: 'Capabilities', title: 'Everything the platform covers', lead: 'Grouped by what you need to do. Each area has its own page with every capability and its status.', center: true, id: 'cap-h' })}${groups}
<div class="group" data-reveal><h3 class="group-title">AI Security Center</h3>${grid([linkCard({ href: '/ai-security/', ic: 'sparkle', title: 'AI Security Center', text: 'AI that helps defend you, and security for the AI you build.', impact: 'Use AI safely and securely.' }, 0), linkCard({ href: '/ai-security/governance/', ic: 'layers', title: 'AI Governance', text: 'Inventory, risk register and approvals for AI systems.' }, 1), linkCard({ href: '/ai-security/red-teaming/', ic: 'alert', title: 'AI Red Teaming', text: 'Controlled, authorised attacks on your AI systems.' }, 2)], 3)}</div>`, { label: 'cap-h' })}
${section(`<div class="split">${`<div>${sectionHead({ kicker: 'Why one platform', title: 'Ten tools give you ten answers. One platform gives you one.', id: 'wo-h' })}${checkList(['Every scanner and every analyst feeds one list of findings', 'Duplicates merged and ranked by real-world risk', 'One history, one set of reports, one source of evidence', 'The same view for leadership, engineers and auditors'], 'big')}</div>`}${quoteCard('Security is not a scan. It is the whole journey from discovering a risk to proving it is fixed.', 'Our guiding principle')}</div>`, { label: 'wo-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'How it works', title: 'Six steps, one platform', center: true, id: 'hw-h' })}${steps(HOW_IT_WORKS)}`, { label: 'hw-h' })}
${section(`${sectionHead({ kicker: 'Plans', title: 'Pick the plan that fits', center: true, id: 'pl-h' })}${plansBlock({ level: 'h3' })}`, { label: 'pl-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: '/platform/', title: 'Platform overview', description: 'Every capability of the unified cybersecurity platform: attack surface, vulnerabilities, applications, APIs, cloud, networks, identities, compliance and AI.', body };
}

export function modulePage(m) {
  const ex = m.example ? EXAMPLES[m.example] : null;
  const related = m.services.map(serviceBySlug).filter(Boolean);
  const siblings = MODULES.filter((x) => x.group === m.group && x.slug !== m.slug).slice(0, 3);
  const a = count(m.features, 'available'), it = count(m.features, 'integration'), p = count(m.features, 'planned');
  const visual = heroCard('At a glance', [
    ['check', `${a + it} capabilities ready today`, m.features.filter((f) => f[2] !== 'planned').slice(0, 2).map((f) => f[0]).join(' · ') || 'See the list below'],
    ['clock', `${p} on the roadmap`, m.features.filter((f) => f[2] === 'planned').slice(0, 2).map((f) => f[0]).join(' · ') || 'Nothing pending'],
    ['trend', 'The business result', m.impact],
  ]);
  const extras = m.clouds ? `<div class="pill-row" data-reveal><p class="eco-label">Supported clouds</p>${tiles(m.clouds, 'tiles-strong')}</div>` : m.frameworks ? `<div class="pill-row" data-reveal><p class="eco-label">Frameworks we map to</p>${tiles(m.frameworks, 'tiles-strong')}</div>` : '';
  const faqItems = [...m.faq, ...MODULE_FAQ];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/platform/', 'Platform'], [`/platform/${m.slug}/`, m.title]], kicker: m.title, title: esc(m.headline), lead: m.lead, ctas: [btn('/pricing/', 'See plans'), btn('/consultation/', 'Book a Consultation', 'secondary', '')], visual })}
${section(statStrip([[m.features.length, 'capabilities in this area'], [a, 'available today'], [it, 'through integrations'], [p, 'on the roadmap']], `${m.title} in numbers`), { cls: 'tight' })}
${section(`${sectionHead({ kicker: 'The problem', title: 'Why this matters', id: 'pr-h' })}<div class="split problem-split"><div class="stack">${m.problems.map((x, i) => `<article class="card challenge row" data-reveal style="--i:${i}"><span class="card-ico warn">${icon('alert')}</span><p>${esc(x)}</p></article>`).join('')}</div>${quoteCard(m.impact, m.title)}</div>`, { label: 'pr-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'The solution', title: 'How we help', lead: m.oneLine, id: 'hh-h' })}${extras}${statusLegend()}${grid(m.features.map((f, i) => featureCard(f, featIcon(f[2]), i)), 3)}`, { label: 'hh-h' })}
${ex ? section(`<div class="split">${sectionHead({ kicker: 'Explained simply', title: 'What a finding looks like', lead: 'Every issue is explained for business owners first. Engineers open the technical details.', id: 'ex-h' })}${finding(ex)}</div>`, { label: 'ex-h', cls: 'tint' }) : ''}
${section(`${sectionHead({ kicker: 'How it works', title: 'From first check to proof it is fixed', center: true, id: 'hw-h' })}${steps(HOW_IT_WORKS)}`, { label: 'hw-h' })}
${section(`${sectionHead({ kicker: 'Who it is for', title: 'Built for the people who own the risk', center: true, id: 'wf-h' })}${audienceGrid(AUDIENCE_BY_GROUP[m.group])}`, { label: 'wf-h' })}
${promiseSplit(`<div>${sectionHead({ kicker: 'Business benefit', title: 'What you get', id: 'bb-h' })}${checkList(m.benefits, 'big')}</div>`)}
${section(`${related.length ? `${sectionHead({ kicker: 'Related services', title: 'Need experts to run it for you?', center: true, id: 'rs-h' })}${grid(related.map(serviceCard), 3)}` : ''}${siblings.length ? `<div class="group"><h3 class="group-title">Related platform areas</h3>${grid(siblings.map(moduleCard), 3)}</div>` : ''}`, { label: 'rs-h' })}
${faq(faqItems)}
${ctaBand()}`;
  return { path: `/platform/${m.slug}/`, title: m.title, description: `${m.title}: ${m.lead}`.slice(0, 300), body, faq: faqItems };
}

/* ---------- Services ---------- */
export function servicesIndex() {
  const offered = SERVICES.filter((s) => s.status === 'available').length;
  const visual = heroCard('How we work', [['fingerprint', 'Authorised', 'Ownership proof and a signed scope before any test.'], ['users', 'Reviewed by people', 'A second analyst checks every finding.'], ['refresh', 'Closed with proof', 'Retests confirm every fix in your report.']]);
  const groups = SERVICE_GROUPS.map((g) => `<div class="group" data-reveal><h3 class="group-title">${esc(g.title)}</h3>${grid(SERVICES.filter((s) => s.group === g.id).map(serviceCard), 3)}</div>`).join('');
  const why = [['eye', 'Plain-language results', 'Every finding explained for leaders, with technical depth for engineers.'], ['shieldCheck', 'Safe by design', 'Production-safe tests, rate limits and an emergency stop.'], ['layers', 'Delivered in the platform', 'Follow progress live; findings, comments and retests in one place.'], ['trend', 'Ranked by real risk', 'CVSS, EPSS, CISA KEV and how important each asset is.'], ['award', 'Proof you can share', 'Reports, compliance mapping and a verifiable certificate.'], ['refresh', 'Retests included', 'Confirm each fix without starting a new engagement.']];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/services/', 'Services']], kicker: 'Security services', title: 'Expert security services, <span class="grad">always authorised and in scope</span>', lead: 'Penetration testing, cloud and AI assessments, compliance and response, delivered by security engineers through one platform.', ctas: [btn('/consultation/', 'Book a Consultation'), btn('/pricing/', 'See plans', 'secondary', '')], visual })}
${section(statStrip([[SERVICES.length, 'security services'], [offered, 'offered today'], [STEPS.length, 'steps in every engagement'], [SERVICE_GROUPS.length, 'service areas']], 'Services in numbers'), { cls: 'tight' })}
${section(`${statusLegend()}${groups}`)}
${section(`${sectionHead({ kicker: 'Why our services', title: 'What makes our testing different', center: true, id: 'wy-h' })}${iconCards(why)}`, { label: 'wy-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'How every engagement works', title: 'From first call to retest', center: true, id: 'hw-h' })}${steps(STEPS)}`, { label: 'hw-h' })}
${promiseSplit(`<div>${sectionHead({ kicker: 'Authorised testing', title: 'We only test what you allow', lead: 'Every engagement starts with proof that you own the assets and a scope you sign. The platform blocks anything outside it.', id: 'at-h' })}</div>`)}
${faq(SHARED_FAQ)}
${ctaBand()}`;
  return { path: '/services/', title: 'Security services', description: 'VAPT, web, API, mobile, cloud, network and AI security testing, compliance assessments, SOC and incident response. Always authorised and scope-controlled.', body, faq: SHARED_FAQ };
}

export function servicePage(s) {
  const mod = s.module ? moduleBySlug(s.module) : null;
  const ex = mod?.example ? EXAMPLES[mod.example] : null;
  const related = SERVICES.filter((x) => x.group === s.group && x.slug !== s.slug).slice(0, 3);
  const faqItems = [...s.faq, ...SHARED_FAQ];
  const cta = `/consultation/?service=${s.slug}`;
  const visual = heroCard(s.status === 'available' ? 'Offered today' : 'Planned service', [
    ['target', `${s.assess.length} areas assessed`, s.assess.slice(0, 2).join(' · ')],
    ['doc', `${s.deliverables.length} deliverables`, s.deliverables.slice(0, 2).join(' · ')],
    ['shieldCheck', 'Authorised and in scope', 'Ownership proof, signed scope and an emergency stop.'],
  ]);
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/services/', 'Services'], [`/services/${s.slug}/`, s.short]], kicker: 'Security service', title: esc(s.title), lead: s.intro, ctas: [btn(cta, 'Book a Consultation'), mod ? btn(`/platform/${mod.slug}/`, `See ${mod.title}`, 'secondary', '') : s.aiLink ? btn(s.aiLink, 'See the AI Security Center', 'secondary', '') : ''], visual })}
${section(`<div class="status-bar" data-reveal>${badge(s.status)}<span>${esc(s.status === 'available' ? 'This service is offered today.' : 'This service is planned. Talk to us if you need it soon.')}</span></div>${statStrip([[s.assess.length, 'areas assessed'], [s.deliverables.length, 'deliverables'], [STEPS.length, 'steps, scoping to retest'], [s.benefits.length, 'business benefits']], `${s.short} in numbers`)}`, { cls: 'tight' })}
${section(`<div class="split">${`<div>${sectionHead({ kicker: 'The business problem', title: 'Why companies ask for it', id: 'bp-h' })}<p class="lead" data-reveal>${esc(s.problem)}</p></div>`}${quoteCard(s.benefits[0], s.short)}</div>`, { label: 'bp-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'What we assess', title: 'In scope for this service', id: 'wa-h' })}${grid(s.assess.map((x, i) => `<article class="card assess" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon('check')}</span><h3>${esc(x)}</h3></article>`), 3)}`, { label: 'wa-h' })}
${section(`${sectionHead({ kicker: 'How the service works', title: 'Authorised and scope-controlled at every step', center: true, id: 'hw-h' })}${steps(STEPS)}`, { label: 'hw-h', cls: 'tint' })}
${ex ? section(`<div class="split">${sectionHead({ kicker: 'In your portal', title: 'Results your whole team understands', lead: 'Each finding answers what the issue is, why it matters, what could happen and how to fix it.', id: 'ip-h' })}${finding(ex)}</div>`, { label: 'ip-h' }) : ''}
${section(`<div class="grid g2"><div class="card" data-reveal><span class="card-ico">${icon('doc')}</span><h2 class="h3" id="dl-h">What you receive</h2>${checkList(s.deliverables)}</div><div class="card" data-reveal style="--i:1"><span class="card-ico">${icon('trend')}</span><h2 class="h3">Business benefits</h2>${checkList(s.benefits)}</div></div>`, { label: 'dl-h', cls: ex ? 'tint' : '' })}
${section(`${sectionHead({ kicker: 'Who it is for', title: 'Who asks for this service', center: true, id: 'wf-h' })}${audienceGrid(AUDIENCE_BY_SERVICE_GROUP[s.group])}`, { label: 'wf-h' })}
${promiseSplit(`<div>${sectionHead({ kicker: 'Safety', title: 'Testing you can defend to your board', lead: 'Production-safe profiles, rate limits, a signed window and a second-person approval for anything intrusive.', id: 'sf-h' })}</div>`)}
${related.length ? section(`${sectionHead({ kicker: 'Related services', title: 'Often booked together', center: true, id: 'rl-h' })}${grid(related.map(serviceCard), 3)}`, { label: 'rl-h' }) : ''}
${faq(faqItems)}
${ctaBand({ title: `Talk to us about ${s.short}.`, text: 'Tell us what you need to protect. A security expert replies within one business day.', primary: [cta, 'Book a Consultation'], secondary: ['/pricing/', 'See plans'] })}`;
  return { path: `/services/${s.slug}/`, title: s.title, description: `${s.title}: ${s.intro}`.slice(0, 300), body, faq: faqItems };
}

/* ---------- Industries and solutions ---------- */
const industryCard = (d, i) => `<a class="card industry-card" href="/industries/${d.slug}/" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon(d.icon)}</span><h3>${esc(d.title)}</h3><p>${esc(d.lead)}</p><span class="more">Learn more ${icon('arrow')}</span></a>`;

export function industriesIndex() {
  const fw = [...new Set(INDUSTRIES.flatMap((d) => d.frameworks))];
  const visual = heroCard('Every industry gets', [['radar', 'Visibility', 'Everything you expose, in one inventory.'], ['target', 'Safe testing', 'Authorised tests inside a signed scope.'], ['flag', 'Evidence', 'Results mapped to the frameworks you answer to.']]);
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/industries/', 'Industries']], kicker: 'Industries', title: 'Security for the way <span class="grad">your industry works</span>', lead: 'Every industry faces different attackers, regulators and systems. We start from yours.', ctas: [btn('/consultation/', 'Book a Consultation'), btn('/pricing/', 'See plans', 'secondary', '')], visual })}
${section(statStrip([[INDUSTRIES.length, 'industries'], [fw.length, 'frameworks we map to'], [SERVICES.length, 'security services'], [5, 'cloud platforms']], 'Industries in numbers'), { cls: 'tight' })}
${section(`${sectionHead({ kicker: 'Choose your industry', title: 'Challenges and solutions by sector', center: true, id: 'ci-h' })}${grid(INDUSTRIES.map(industryCard), 3)}`, { label: 'ci-h' })}
${section(`<div class="split"><div>${sectionHead({ kicker: 'Common ground', title: 'What every industry needs', id: 'cg-h' })}${checkList(['Know every internet-facing asset you own', 'Fix the weaknesses attackers actually use', 'Prove testing and fixes to customers and regulators', 'Keep data in the region you choose'], 'big')}</div>${quoteCard('Different regulators ask the same question: can you prove you test, fix and keep records?', 'What we hear in every sector')}</div>`, { label: 'cg-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'How it works', title: 'One approach, tuned to your sector', center: true, id: 'hw-h' })}${steps(HOW_IT_WORKS)}`, { label: 'hw-h' })}
${section(`<div class="pill-row center" data-reveal><p class="eco-label">Frameworks we can map your results to</p>${tiles(fw, 'tiles-strong')}<p class="muted small">Mapping provides evidence for your audits. It is not a certification or a guarantee of compliance.</p></div>`, { cls: 'tint' })}
${faq(INDUSTRY_FAQ)}
${ctaBand()}`;
  return { path: '/industries/', title: 'Industries', description: 'Cybersecurity for banking, FinTech, healthcare, SaaS, e-commerce, government, education, manufacturing and enterprise cloud businesses.', body, faq: INDUSTRY_FAQ };
}

export function industryPage(d) {
  const help = d.help.map(([slug, kind], i) => {
    if (kind === 'service') return serviceCard(serviceBySlug(slug), i);
    if (kind === 'ai') return linkCard({ href: '/ai-security/', ic: 'sparkle', title: 'AI Security Center', text: 'AI-powered security and security for your AI systems.' }, i);
    return moduleCard(moduleBySlug(slug), i);
  });
  const ex = EXAMPLES[INDUSTRY_EXAMPLE[d.slug]];
  const others = INDUSTRIES.filter((x) => x.slug !== d.slug);
  const visual = heroCard('What we hear most often', d.challenges.map((c, i) => [['alert', 'eye', 'flag'][i] || 'alert', ['The risk', 'The blind spot', 'The pressure'][i] || 'Challenge', c]));
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/industries/', 'Industries'], [`/industries/${d.slug}/`, d.title]], kicker: 'Industry solution', title: esc(d.title), lead: d.lead, ctas: [btn('/consultation/', 'Book a Consultation'), btn('/pricing/', 'See plans', 'secondary', '')], visual })}
${section(statStrip([[d.help.length, 'recommended starting points'], [d.frameworks.length, 'frameworks we map to'], [SERVICES.length, 'security services available'], [6, 'safety controls on every test']], `${d.title} in numbers`), { cls: 'tight' })}
${section(`${sectionHead({ kicker: 'Your challenges', title: 'The risks your sector faces', id: 'ch-h' })}<div class="split problem-split"><div class="stack">${d.challenges.map((c, i) => `<article class="card challenge row" data-reveal style="--i:${i}"><span class="card-ico warn">${icon('alert')}</span><p>${esc(c)}</p></article>`).join('')}</div>${quoteCard(d.lead, d.title)}</div>`, { label: 'ch-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'How we help', title: 'Where to start', id: 'hh-h' })}${grid(help, 4)}`, { label: 'hh-h' })}
${ex ? section(`<div class="split">${sectionHead({ kicker: 'A typical finding', title: 'Explained for your whole team', lead: 'Plain language for leadership, technical details for engineers.', id: 'tf-h' })}${finding(ex)}</div>`, { label: 'tf-h', cls: 'tint' }) : ''}
${section(`<div class="pill-row center" data-reveal><p class="eco-label">Frameworks we can map your results to</p>${tiles(d.frameworks, 'tiles-strong')}<p class="muted small">Mapping provides evidence for your audits. It is not a certification or a guarantee of compliance.</p></div>`)}
${section(`${sectionHead({ kicker: 'How it works', title: 'From first check to proof it is fixed', center: true, id: 'hw-h' })}${steps(HOW_IT_WORKS)}`, { label: 'hw-h', cls: 'tint' })}
${promiseSplit(`<div>${sectionHead({ kicker: 'Trust', title: 'Built for regulated, high-stakes work', lead: 'Isolated client workspaces, the data region you choose and a tamper-evident record of every action.', id: 'tr-h' })}</div>`)}
${section(`${sectionHead({ kicker: 'Other industries', title: 'Explore other sectors', center: true, id: 'oi-h' })}<ul class="tiles tiles-strong tiles-links center-tiles">${others.map((x) => `<li><a href="/industries/${x.slug}/">${esc(x.title)}</a></li>`).join('')}</ul>`, { label: 'oi-h' })}
${faq(INDUSTRY_FAQ)}
${ctaBand()}`;
  return { path: `/industries/${d.slug}/`, title: `Cybersecurity for ${d.title}`, description: `${d.title}: ${d.lead}`, body, faq: INDUSTRY_FAQ };
}

export function solutionsPage() {
  const visual = heroCard('Pick a goal', SOLUTIONS.slice(0, 3).map((s) => [s.icon, s.title, s.text]));
  const audiences = [['briefcase', 'Business owners and CEOs', 'One honest answer to how secure you are.'], ['trend', 'CISOs and CTOs', 'Risk ranked by real-world danger, with trends.'], ['server', 'IT and security managers', 'One list of issues with owners and deadlines.'], ['code', 'Developers and DevOps', 'Fix steps they can ship the same day.'], ['flag', 'Compliance teams', 'Evidence mapped to your frameworks.'], ['building', 'MSSPs and partners', 'Many clients from one platform.']];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/solutions/', 'Solutions']], kicker: 'Solutions', title: 'Start with the problem <span class="grad">you need to solve</span>', lead: 'Pick a goal. Each solution combines the platform and our services, and grows with you.', ctas: [btn('/consultation/', 'Book a Consultation'), btn('/pricing/', 'See plans', 'secondary', '')], visual })}
${section(statStrip([[SOLUTIONS.length, 'solutions by goal'], [MODULES.length, 'platform areas behind them'], [SERVICES.length, 'security services'], [INDUSTRIES.length, 'industries']], 'Solutions in numbers'), { cls: 'tight' })}
${section(`<div class="solution-list">${SOLUTIONS.map((s, i) => `<article class="card solution" id="${s.slug}" data-reveal style="--i:${i % 6}"><span class="card-ico">${icon(s.icon)}</span><div class="solution-body"><h2 class="h3">${esc(s.title)}</h2><p>${esc(s.text)}</p>${checkList(SOLUTION_POINTS[s.slug] || [], 'compact')}<div class="link-row">${s.links.map(([h, l]) => `<a class="text-link" href="${h}">${esc(l)} ${icon('arrow')}</a>`).join('')}</div></div></article>`).join('')}</div>`)}
${section(`${sectionHead({ kicker: 'Who we help', title: 'One platform for everyone who owns security', center: true, id: 'wh-h' })}${audienceGrid(audiences)}`, { label: 'wh-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'How it works', title: 'The same safe approach for every goal', center: true, id: 'hw-h' })}${steps(HOW_IT_WORKS)}`, { label: 'hw-h' })}
${section(`${sectionHead({ kicker: 'By industry', title: 'Or start from your industry', center: true, id: 'bi-h' })}<ul class="tiles tiles-strong tiles-links center-tiles">${INDUSTRIES.map((d) => `<li><a href="/industries/${d.slug}/">${esc(d.title)}</a></li>`).join('')}</ul>`, { label: 'bi-h', cls: 'tint' })}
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
  const visual = heroCard('Start here', [['book', 'Read a guide', 'Short articles on attack surface, AI and reports.'], ['award', 'See a sample report', 'What your results will look like.'], ['shieldCheck', 'Check our safety model', 'How we keep testing authorised and safe.']]);
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources']], kicker: 'Resources', title: 'Learn, compare and <span class="grad">decide with confidence</span>', lead: 'Guides, a sample report and how we keep your data and testing safe.', ctas: [btn('/blog/', 'Read the blog'), btn('/sample-report/', 'See a sample report', 'secondary', '')], visual })}
${section(grid(cards, 3))}
${section(`<div class="split">${sectionHead({ kicker: 'Sample report', title: 'See what your results will look like', lead: 'Every finding answers six questions in plain language, with technical details for engineers.', id: 'sr-h' })}<div>${finding(EXAMPLES.sqli)}<div class="center-cta">${btn('/sample-report/', 'See the full sample report', 'secondary')}</div></div></div>`, { label: 'sr-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'Latest guides', title: 'From the security blog', center: true, id: 'lg-h' })}${grid(ARTICLES.map((a, i) => linkCard({ href: `/blog/${a.slug}/`, ic: a.icon, title: a.title, text: `${a.summary} ${a.minutes} min read.` }, i)), 3)}`, { label: 'lg-h' })}
${ctaBand()}`;
  return { path: '/resources/', title: 'Resources', description: 'Cybersecurity guides, a sample security report, trust information and pricing.', body };
}

export function blogIndex() {
  const [first, ...rest] = ARTICLES;
  const visual = heroCard('Topics', ARTICLES.map((a) => [a.icon, a.title, `${a.minutes} min read`]));
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources'], ['/blog/', 'Blog']], kicker: 'Security blog', title: 'Security, <span class="grad">explained simply</span>', lead: 'Short guides for business owners, CTOs and security teams.', visual })}
${section(`<a class="card featured-post" href="/blog/${first.slug}/" data-reveal><span class="eyebrow">Featured guide · ${first.minutes} min read</span><h2>${esc(first.title)}</h2><p>${esc(first.summary)}</p><ul class="post-points">${first.body.map(([h]) => `<li>${icon('check')}${esc(h)}</li>`).join('')}</ul><span class="more">Read the guide ${icon('arrow')}</span></a>`)}
${section(`${sectionHead({ kicker: 'More guides', title: 'Keep reading', center: true, id: 'mg-h' })}${grid(rest.map((a, i) => linkCard({ href: `/blog/${a.slug}/`, ic: a.icon, title: a.title, text: `${a.summary} ${a.minutes} min read.` }, i)), 2)}`, { label: 'mg-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: '/blog/', title: 'Security blog', description: 'Plain-language cybersecurity guides: attack surface management, prompt injection, reading a penetration test report.', body };
}

const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function articlePage(a) {
  const others = ARTICLES.filter((x) => x.slug !== a.slug);
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/blog/', 'Blog'], [`/blog/${a.slug}/`, a.title]], kicker: `Guide · ${a.minutes} min read`, title: esc(a.title), lead: a.summary })}
<section class="section"><div class="container article-layout">
  <article class="prose">${a.body.map(([h, p]) => `<h2 id="${slug(h)}">${esc(h)}</h2><p>${esc(p)}</p>`).join('')}
    <div class="takeaway" data-reveal><p class="eyebrow">Key takeaways</p>${checkList(a.body.map(([h]) => h))}</div>
  </article>
  <aside class="article-aside">
    <nav class="toc card" aria-label="On this page"><p class="eyebrow">On this page</p><ol>${a.body.map(([h]) => `<li><a href="#${slug(h)}">${esc(h)}</a></li>`).join('')}</ol></nav>
    <div class="card aside-cta"><span class="card-ico">${icon('shieldCheck')}</span><h2 class="h3">Put it into practice</h2><p>Plans from ₹1,999 a month, in INR or USD.</p>${btn('/pricing/', 'See plans')}</div>
  </aside>
</div></section>
${section(`${sectionHead({ kicker: 'Keep reading', title: 'More guides', center: true, id: 'kr-h' })}${grid(others.map((x, i) => linkCard({ href: `/blog/${x.slug}/`, ic: x.icon, title: x.title, text: x.summary }, i)), 2)}`, { label: 'kr-h', cls: 'tint' })}
${ctaBand()}`;
  return { path: `/blog/${a.slug}/`, title: a.title, description: a.summary, body };
}

export function caseStudiesPage() {
  const include = [['briefcase', 'The challenge', 'What the client needed to protect, and why.'], ['target', 'What we tested', 'Scope, approach and timeline, with permission.'], ['trend', 'What changed', 'Risks fixed and verified, in plain language.'], ['award', 'The evidence', 'Reports and certificates the client could share.']];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/resources/', 'Resources'], ['/case-studies/', 'Case studies']], kicker: 'Case studies', title: 'Real results, <span class="grad">shared with permission</span>', lead: 'We publish case studies only with written approval from the client. None have been published yet.', visual: heroCard('Our rule', [['lock', 'Written approval first', 'No client is named without consent.'], ['eye', 'No sensitive details', 'Findings are never published.'], ['check', 'Real, verifiable results', 'No invented numbers or quotes.']]) })}
${section(`${sectionHead({ kicker: 'Coming soon', title: 'What each case study will include', center: true, id: 'wi-h' })}${iconCards(include, 4)}`, { label: 'wi-h' })}
${section(`<div class="empty card" data-reveal><span class="card-ico">${icon('award')}</span><h2 class="h3">Until then, see a sample report</h2><p>See exactly how findings are explained to leadership and engineers.</p><div class="actions">${btn('/sample-report/', 'See the sample report')}${btn('/contact/', 'Ask about references', 'secondary', '')}</div></div>`, { cls: 'tint' })}
${ctaBand()}`;
  return { path: '/case-studies/', title: 'Case studies', description: 'Client case studies, published only with written client approval.', body };
}

/* ---------- Trust ---------- */
export function trustPage() {
  const data = [['lock', 'Encrypted everywhere', 'Encryption in transit and at rest.'], ['globe', 'Your data region', 'Choose where each client’s data is stored.'], ['building', 'Isolated workspaces', 'Every client’s data, users and reports kept apart and checked by automated tests.'], ['sparkle', 'No AI training on your data', 'Your data is never used to train AI models. AI output is reviewed by people.'], ['doc', 'Tamper-evident activity log', 'Who did what, and when, in a hash-chained log you can export.'], ['box', 'Secure development', 'Signed container images, dependency scanning and secrets kept out of code.']];
  const visual = heroCard('Our safety model', [['fingerprint', 'Ownership first', 'No test until you prove the asset is yours.'], ['pen', 'Signed scope', 'Only the assets, window and tests you approve.'], ['power', 'Emergency stop', 'Your contact can halt everything at once.']]);
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/trust/', 'Trust']], kicker: 'Trust and security', title: 'A security company <span class="grad">should be the safest one</span>', lead: 'How we keep testing safe, protect your data and handle vulnerability reports.', ctas: [btn('#disclosure', 'Report a vulnerability', 'secondary', '')], visual })}
${section(statStrip([[SAFETY_STEPS.length, 'safety controls on every test'], [6, 'access roles, checked on every request'], [0, 'unreviewed findings sent to clients'], [0, 'certifications claimed that we do not hold']], 'Trust in numbers'), { cls: 'tight' })}
${section(`${sectionHead({ kicker: 'Safe testing', title: 'Six controls on every test', center: true, id: 'st-h' })}${steps(SAFETY_STEPS)}`, { label: 'st-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'Data protection', title: 'How we protect your data', center: true, id: 'dp-h' })}${iconCards(data)}`, { label: 'dp-h' })}
${promiseSplit(`<div>${sectionHead({ kicker: 'Our promises', title: 'Enforced in the product, not just written down', lead: 'Each promise is checked by the platform and recorded in the audit log.', id: 'op-h' })}</div>`, 'What we will never do')}
${section(`<div class="grid g2"><div class="card" data-reveal><span class="card-ico">${icon('award')}</span><h2 class="h3">Certifications</h2><p>We do not claim certifications we do not hold. Our own certification plans are listed here with their real status.</p><ul class="status-list"><li><span>ISO/IEC 27001</span><span class="badge badge-planned">Planned</span></li><li><span>SOC 2 Type II</span><span class="badge badge-planned">Planned</span></li></ul></div>
<div class="card" id="disclosure" data-reveal style="--i:1"><span class="card-ico">${icon('bug')}</span><h2 class="h3">Responsible disclosure</h2><p>Found a vulnerability in our website or platform? Email <a href="mailto:${esc(SITE.securityEmail)}">${esc(SITE.securityEmail)}</a> with the details. Please give us reasonable time to fix it before sharing it publicly, and do not access other people’s data.</p></div></div>
<div class="group">${sectionHead({ kicker: 'Disclosure process', title: 'What happens when you report an issue', center: true, id: 'dpr-h' })}${steps(DISCLOSURE_STEPS)}</div>`)}
${faq([['Do you use credentials you find during testing?', 'Never. Exposed credentials are reported with redacted proof and never used.'], ['Who can see our findings?', 'Only the people in your workspace and the analysts assigned to it. Viewers never see drafts.'], ['Where is our data stored?', 'In the region you choose, separate from every other client.']])}
${ctaBand()}`;
  return { path: '/trust/', title: 'Trust and security', description: 'How we keep security testing safe, protect client data and handle responsible disclosure.', body };
}

/* ---------- Pricing ---------- */
export function pricingPage() {
  const faqItems = [...PRICING_FAQ, ...PRICING_EXTRA_FAQ];
  const body = `${pageHero({ crumbs: [['/', 'Home'], ['/pricing/', 'Pricing']], kicker: 'Pricing', title: 'Simple plans. <span class="grad">No surprise invoices.</span>', lead: 'Four plans from ₹1,999 to ₹11,999 a month, in INR or USD. Every plan includes ownership proof, signed scopes, the emergency stop and findings reviewed by an analyst. No free plan and no free trial.' })}
<section class="section tight"><div class="container">${plansBlock()}</div></section>
${section(`${sectionHead({ kicker: 'Included in every plan', title: 'The safety and quality you get on day one', center: true, id: 'ie-h' })}${iconCards(PLAN_INCLUDES)}`, { label: 'ie-h', cls: 'tint' })}
${section(`${sectionHead({ kicker: 'Compare plans', title: 'Every feature, plan by plan', center: true, id: 'cmp-h' })}${compareTable(PLAN_COMPARE, PLANS)}<p class="muted small center compare-note">Swipe sideways on a phone to see every plan.</p>`, { label: 'cmp-h' })}
${section(`<div class="split"><div>${sectionHead({ kicker: 'Not sure which plan?', title: 'We will help you choose', lead: 'Tell us how many domains, apps, APIs and cloud accounts you have. We recommend the plan that fits, with no free trial and no pressure.', id: 'ns-h' })}<div class="actions">${btn('/contact/', 'Talk to sales')}${btn('/consultation/', 'Book a consultation', 'secondary', '')}</div></div>${quoteCard('Priced by the number of assets you test, so you only pay for what you protect.', 'How our pricing works')}</div>`, { label: 'ns-h', cls: 'tint' })}
${faq(faqItems)}
${ctaBand({ primary: ['/contact/', 'Talk to sales'], secondary: ['/login/', 'Login to the portal'] })}`;
  return { path: '/pricing/', title: 'Pricing', description: 'Four cybersecurity plans from ₹1,999 to ₹11,999 a month, shown in INR or USD, with monthly or annual billing. No free plan or free trial.', body, faq: faqItems };
}

/* ---------- Contact and consultation ---------- */
const contactAside = () => `<aside class="contact-aside" data-reveal>
  <div class="card"><span class="card-ico">${icon('mail')}</span><h2 class="h3">Email us</h2><p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p><p class="muted small">Sales: <a href="mailto:${esc(SITE.salesEmail)}">${esc(SITE.salesEmail)}</a></p></div>
  <div class="card"><span class="card-ico">${icon('clock')}</span><h2 class="h3">Reply within one business day</h2><p>From a security engineer, not a sales script.</p></div>
  <div class="card"><span class="card-ico">${icon('card')}</span><h2 class="h3">Know your plan?</h2><p><a href="/pricing/">Compare plans in INR or USD</a></p></div>
  <div class="card"><span class="card-ico">${icon('shieldCheck')}</span><h2 class="h3">Found a vulnerability?</h2><p><a href="/trust/#disclosure">Responsible disclosure</a></p></div>
</aside>`;
const CONTACT_FAQ = [['How quickly will you reply?', 'Within one business day, from a security engineer.'], ['Is there a trial or a demo?', 'No. There is no free plan and no free trial. We help you choose the right paid plan and agree a scope before any testing starts.'], ['What should I include in my message?', 'The assets you want to protect (domains, apps, APIs, clouds) and any deadline, such as an audit or a customer review.']];
const formPage = (path, title, description, heroTitle, lead, type, visual) => ({ path, title, description, faq: CONTACT_FAQ, body: `${pageHero({ crumbs: [['/', 'Home'], [path, title]], kicker: title, title: heroTitle, lead, visual })}
<section class="section"><div class="container form-layout">${leadForm(type)}${contactAside()}</div></section>
${section(`${sectionHead({ kicker: 'What happens next', title: 'From message to first results', center: true, id: 'nx-h' })}${steps(NEXT_STEPS)}`, { label: 'nx-h', cls: 'tint' })}
${faq(CONTACT_FAQ)}` });

export const contactPage = () => formPage('/contact/', 'Contact', 'Contact the sales team about plans, pricing, partnerships or references.', 'Talk to <span class="grad">our team</span>', 'Questions about plans, pricing or partnerships. We reply within one business day.', 'sales',
  heroCard('We can help with', [['card', 'Choosing a plan', 'Starter to Enterprise, in INR or USD.'], ['building', 'Partnerships', 'MSSPs and consultancies.'], ['users', 'References', 'Shared with permission.']]));
export const consultationPage = () => formPage('/consultation/', 'Security consultation', 'Book a consultation with a security expert about your applications, cloud, networks or AI.', 'Talk to a <span class="grad">security expert</span>', 'Tell us what you need to protect, or which service you are interested in.', 'consultation',
  heroCard('In your consultation', [['target', 'Your attack surface', 'What you expose and where to start.'], ['shieldCheck', 'The right service', 'VAPT, cloud, API, AI or compliance.'], ['pen', 'A clear scope', 'What we will test, when and how.']]));

/* ---------- Legal ---------- */
const legal = (path, title, description, sections) => ({ path, title, description, body: `${pageHero({ crumbs: [['/', 'Home'], [path, title]], kicker: 'Legal', title: esc(title), lead: 'Draft for review by legal counsel before the website is published.' })}
<section class="section"><div class="container article-layout">
  <article class="prose">${sections.map(([h, p]) => `<h2 id="${slug(h)}">${esc(h)}</h2><p>${esc(p)}</p>`).join('')}</article>
  <aside class="article-aside"><nav class="toc card" aria-label="On this page"><p class="eyebrow">On this page</p><ol>${sections.map(([h]) => `<li><a href="#${slug(h)}">${esc(h)}</a></li>`).join('')}</ol></nav>
  <div class="card aside-cta"><span class="card-ico">${icon('mail')}</span><h2 class="h3">Questions?</h2><p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p></div></aside>
</div></section>` });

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
  ['Plans and prices', 'Prices are shown in INR and USD and exclude taxes. There is no free plan and no free trial.'],
  ['Accuracy', 'Features marked Planned are under development and may change.'],
  ['Intellectual property', 'Content on this website belongs to the company unless stated otherwise.'],
  ['Contact', `Questions about these terms: ${SITE.email}.`],
]);
