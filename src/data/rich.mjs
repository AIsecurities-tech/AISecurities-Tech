/** Shared content for the richer page templates: audiences, safety promises, plan comparison,
 *  solution points and industry examples. No invented customers, numbers or certifications. */

/** Who each platform area is for, by module group. [icon, who, what they get] */
export const AUDIENCE_BY_GROUP = {
  visibility: [['briefcase', 'Leadership', 'A clear, honest answer to how exposed the business is.'], ['server', 'IT and security teams', 'One list of what to fix, ranked by real risk.'], ['flag', 'Auditors and compliance', 'Evidence of continuous visibility and fixes.']],
  testing: [['code', 'Developers', 'Evidence and fix steps they can ship the same day.'], ['shieldCheck', 'Security teams', 'Safe, repeatable testing with analyst review.'], ['briefcase', 'Product leaders', 'Proof of security for customers and partners.']],
  infra: [['cloud', 'Cloud and platform teams', 'Risky settings explained, per provider.'], ['server', 'IT operations', 'Clear patching and hardening priorities.'], ['flag', 'Compliance teams', 'Results mapped to CIS and your frameworks.']],
  operations: [['pulse', 'SOC and security teams', 'Faster, more consistent investigations.'], ['flag', 'Risk and compliance', 'Evidence and exceptions in one place.'], ['briefcase', 'Leadership', 'Risk you can report to the board.']],
};

/** Who each service is for, by service group. */
export const AUDIENCE_BY_SERVICE_GROUP = {
  offensive: [['briefcase', 'Companies answering security questionnaires', 'A recent, credible test report to share.'], ['code', 'Product and engineering teams', 'Realistic findings with clear fixes.'], ['flag', 'Regulated businesses', 'Evidence of regular, authorised testing.']],
  cloud: [['cloud', 'Teams running on the cloud', 'Safer settings without changing how you work.'], ['git', 'DevOps and platform teams', 'Security that keeps pace with delivery.'], ['flag', 'Compliance owners', 'Configuration evidence for audits.']],
  ai: [['sparkle', 'Teams launching AI features', 'Confidence that your AI cannot be talked into leaking data.'], ['users', 'Owners of AI agents', 'Agents that stay within what they should do.'], ['flag', 'Risk and governance teams', 'AI risks mapped to recognised frameworks.']],
  operations: [['shieldCheck', 'Security leaders', 'Continuous visibility and support when it counts.'], ['flag', 'Compliance and audit teams', 'Evidence collected as you go, not before an audit.'], ['briefcase', 'Leadership', 'A clear view of risk over time.']],
};

/** Safety promises enforced by the platform on every test. */
export const SAFETY_PROMISES = [
  'Nothing is tested until you prove ownership',
  'Testing only inside the scope and window you sign',
  'No destructive tests, ever',
  'Every finding reviewed by an analyst before you see it',
  'Your emergency contact can stop testing instantly',
  'Every action recorded in a tamper-evident log',
];

/** Extra FAQ shown on every platform capability page. */
export const MODULE_FAQ = [
  ['Is this included in our plan?', 'Capabilities marked Available are included according to your plan’s limits. See the pricing page for what each plan covers.'],
  ['How do we get started?', 'Choose a plan or book a consultation. You prove you own your assets, sign a scope, and results appear in your portal.'],
];

export const INDUSTRY_FAQ = [
  ['Do you work with businesses of our size?', 'Yes. Plans start at ₹1,999 a month for a few assets and grow to enterprise coverage with a named security lead.'],
  ['Can you help with our regulator’s requirements?', 'We map your security results to the frameworks you answer to and give you the evidence. Your auditor or regulator decides on compliance.'],
];

/** Which example finding fits each industry. */
export const INDUSTRY_EXAMPLE = {
  'banking-financial-services': 'bola', fintech: 'bola', healthcare: 'exposedConfig', 'saas-technology': 'sqli',
  ecommerce: 'sqli', government: 'takeover', education: 'takeover', manufacturing: 'exposedConfig', 'enterprise-cloud': 'bucket',
};

/** Three points per solution. */
export const SOLUTION_POINTS = {
  'know-your-attack-surface': ['Subdomains from certificate logs and DNS', 'Email spoofing and TLS checks', 'Scheduled re-checks inside your window'],
  'continuous-testing': ['Engagements followed live in the portal', 'Findings reviewed before you see them', 'One-click retests and closure reports'],
  'secure-your-cloud': ['Read-only role, nothing changed', 'CIS benchmark checks per provider', 'One risk view across all your clouds'],
  'pass-your-audit': ['ISO 27001, SOC 2, PCI DSS, DPDP and more', 'Signed scopes and audit log as evidence', 'A certificate anyone can verify'],
  'secure-your-ai': ['Prompt injection and data leakage testing (planned)', 'AI governance mapped to NIST AI RMF (planned)', 'AI drafts verified by an analyst today'],
  'for-security-partners': ['Isolated workspace per client', 'Six roles with permission checks', 'Per-client reports and certificates'],
};

/** What every plan includes. [icon, title, text] */
export const PLAN_INCLUDES = [
  ['fingerprint', 'Ownership proof', 'Nothing is tested until you prove you own it.'],
  ['pen', 'Signed digital scope', 'Assets, window and allowed tests, sealed and recorded.'],
  ['power', 'Emergency stop', 'Your emergency contact can halt all testing instantly.'],
  ['users', 'Analyst-reviewed findings', 'No unreviewed scanner noise reaches your team.'],
  ['doc', 'PDF reports', 'Executive and technical reports in plain language.'],
  ['lock', 'Isolated workspace', 'Your data, users and reports kept apart from every other client.'],
];

/** Plan comparison: [feature, Starter, Growth, Business, Enterprise]. true = included, false = not. */
export const PLAN_COMPARE = [
  ['Assets', '3', '10', '25', '50'],
  ['Users', '2', '5', '10', 'Unlimited'],
  ['Ownership proof, signed scope and emergency stop', true, true, true, true],
  ['Analyst-reviewed findings', true, true, true, true],
  ['Executive and technical PDF reports', true, true, true, true],
  ['Attack surface checks', 'Weekly', 'Weekly', 'Daily', 'Daily'],
  ['Web application testing', false, 'Monthly', 'Monthly', 'Monthly'],
  ['API security testing', false, true, true, true],
  ['Risk score with EPSS and CISA KEV', false, true, true, true],
  ['One-click retests', false, 'Unlimited', 'Unlimited', 'Unlimited'],
  ['Compliance mapping', false, true, true, true],
  ['Cloud posture accounts', false, false, '2', '5'],
  ['Network and server scans', false, false, true, true],
  ['Compliance reports and certificate of testing', false, false, true, true],
  ['Analyst-led VAPT review', false, false, false, 'Twice a year'],
  ['Choice of data region', false, false, false, true],
  ['Named security lead', false, false, false, true],
  ['Support', 'Email', 'Priority email', 'Chat and email', 'Phone'],
];

export const PRICING_EXTRA_FAQ = [
  ['Can we change plans later?', 'Yes. Talk to us when your number of assets grows and we will move you to the plan that fits.'],
  ['Are taxes included?', 'No. Prices exclude GST for customers in India and local taxes elsewhere.'],
];

/** What happens after someone contacts us. */
export const NEXT_STEPS = [
  ['mail', 'We reply', 'A security engineer replies within one business day.'],
  ['calendar', 'A short call', 'We learn what you need to protect and recommend a plan.'],
  ['pen', 'You sign the scope', 'Prove ownership and sign a digital scope in the portal.'],
  ['radar', 'Testing starts', 'Results appear in your portal as analysts review them.'],
];

/** How we handle a vulnerability report. */
export const DISCLOSURE_STEPS = [
  ['mail', 'You report it', 'Email the details to our security address.'],
  ['eye', 'We confirm', 'We acknowledge your report and investigate it.'],
  ['refresh', 'We fix it', 'We fix the issue and tell you when it is resolved.'],
  ['shieldCheck', 'Coordinated disclosure', 'We agree with you when details can be shared publicly.'],
];

/** How safety works on every test. */
export const SAFETY_STEPS = [
  ['fingerprint', 'Prove ownership', 'A DNS record, a file or a read-only cloud role.'],
  ['pen', 'Sign the scope', 'Assets, window, allowed tests and an emergency contact.'],
  ['shield', 'Gate every job', 'Each test is checked against the scope when queued and when it runs.'],
  ['users', 'Second-person approval', 'Intrusive tests and reports need a senior approver.'],
  ['power', 'Stop at any time', 'The kill switch halts testing for one client or everywhere.'],
  ['doc', 'Record everything', 'A hash-chained audit log you can export.'],
];
