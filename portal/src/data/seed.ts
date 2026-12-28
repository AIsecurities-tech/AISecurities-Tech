/**
 * Fictional demo dataset. Every company, person, domain and account here is invented
 * (example.com domains, 000000000000 account ids). Generated from a fixed seed so the demo is the
 * same on every load; user actions are layered on top by the store.
 */
import { sha256 } from './sha256';
import type {
  AiFinding, AiProvider, AiRun, AiSystem, Asset, AuditEvent, Client, CloudAccount, Control, Cve, Engagement, Evidence, Finding, Incident,
  Integration, Invoice, Module, Notification, Provider, Report, Request, Scan, Schedule, Scope, Severity, User,
} from './types';

/* ---------- deterministic helpers ---------- */
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const r = rng(20261228);
const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)]!;
const DAY = 86_400_000;
const NOW = Date.now();
export const daysAgo = (d: number) => new Date(NOW - d * DAY).toISOString();
const daysAhead = (d: number) => new Date(NOW + d * DAY).toISOString();
const SLA: Record<Severity, number> = { critical: 7, high: 14, medium: 30, low: 60, info: 90 };

/* ---------- clients ---------- */
export const CLIENTS: Client[] = [
  { id: 'c1', name: 'Example Retail', industry: 'E-commerce', region: 'India (Mumbai)', plan: 'Business', currency: 'INR', contact: 'priya.shah@retail.example.com', analyst: 'Rahul Verma', status: 'active', since: daysAgo(320) },
  { id: 'c2', name: 'Northwind Health', industry: 'Healthcare', region: 'EU (Frankfurt)', plan: 'Enterprise', currency: 'USD', contact: 'it-security@northwind.example.com', analyst: 'Meera Iyer', status: 'active', since: daysAgo(540) },
  { id: 'c3', name: 'Globex FinServ', industry: 'Banking and Financial Services', region: 'India (Mumbai)', plan: 'Enterprise', currency: 'INR', contact: 'ciso@globex.example.com', analyst: 'Rahul Verma', status: 'active', since: daysAgo(210) },
  { id: 'c4', name: 'Initech SaaS', industry: 'SaaS and Technology', region: 'US (Virginia)', plan: 'Growth', currency: 'USD', contact: 'secops@initech.example.com', analyst: 'Kabir Rao', status: 'active', since: daysAgo(95) },
];
const DOMAIN: Record<string, string> = { c1: 'retail.example.com', c2: 'northwind.example.com', c3: 'globex.example.com', c4: 'initech.example.com' };

/* ---------- assets ---------- */
export const ASSETS: Asset[] = [];
let aid = 0;
const asset = (clientId: string, type: Asset['type'], target: string, extra: Partial<Asset> = {}) => {
  const a: Asset = { id: `A-${String(++aid).padStart(3, '0')}`, clientId, type, target, environment: 'production', criticality: 'medium', owner: 'Platform team', state: 'approved', method: 'dns', tags: [], addedAt: daysAgo(30 + Math.floor(r() * 200)), ...extra };
  ASSETS.push(a); return a;
};
for (const c of CLIENTS) {
  const d = DOMAIN[c.id]!;
  asset(c.id, 'domain', d, { criticality: 'high', tags: ['brand'] });
  asset(c.id, 'url', `https://www.${d}`, { criticality: 'high', owner: 'Web team', method: 'file' });
  asset(c.id, 'url', `https://shop.${d}`, { criticality: 'high', owner: 'Web team', method: 'file', tags: ['payments'] });
  asset(c.id, 'url', `https://staging.${d}`, { environment: 'staging', criticality: 'low', state: 'verified', owner: 'QA team', method: 'file' });
  asset(c.id, 'api', `https://api.${d}/v2`, { criticality: 'high', owner: 'API team', method: 'file', tags: ['openapi'] });
  asset(c.id, 'ip_range', `203.0.113.${(Number(c.id.slice(1)) - 1) * 32}/28`, { owner: 'Infrastructure', criticality: 'medium' });
  asset(c.id, 'cloud_account', `aws:00000000000${c.id.slice(1)}`, { method: 'cloud_role', owner: 'Cloud team', criticality: 'high' });
  asset(c.id, 'repository', `github.com/${c.name.split(' ')[0]!.toLowerCase()}/storefront`, { method: 'repo', owner: 'Engineering', environment: 'development' });
  asset(c.id, 'image', `registry.${d}/storefront:2.14`, { method: 'repo', owner: 'Engineering' });
  asset(c.id, 'server', `bastion-01.${d}`, { owner: 'Infrastructure' });
  asset(c.id, 'ai_app', `https://assist.${d}`, { owner: 'Digital team', tags: ['chatbot', 'llm'], criticality: 'high', method: 'file' });
  asset(c.id, 'domain', `${d.split('.')[0]}-promo.example.net`, { state: 'pending', criticality: 'low', owner: 'Marketing' });
}
const assetOf = (clientId: string, type: Asset['type'], i = 0) => ASSETS.filter((a) => a.clientId === clientId && a.type === type)[i] ?? ASSETS.find((a) => a.clientId === clientId)!;

/* ---------- finding templates ---------- */
type T = { module: Module; type: Asset['type']; idx?: number; title: string; plain: string; sev: Severity; cvss: number; epss: number; kev?: boolean; cwe: string; owasp?: string; cve?: string; cis?: string; provider?: Provider; what: string; why: string; could: string; fix: string; evidence: string };
const TEMPLATES: T[] = [
  { module: 'web', type: 'url', idx: 1, title: 'SQL injection in product search', plain: 'The shop search box can be used to read your customer database', sev: 'critical', cvss: 9.8, epss: 0.94, kev: true, cwe: 'CWE-89', owasp: 'A03:2021 Injection', what: 'The search feature passes what visitors type straight into a database query.', why: 'Anyone on the internet can use it, without an account.', could: 'An attacker could read or change customer records, including names, emails and orders.', fix: 'Use parameterised queries in the search handler and add input validation.', evidence: 'GET /search?q=1%27%20AND%20SLEEP(5)--  → response delayed 5.02 s (time-based)' },
  { module: 'web', type: 'url', idx: 0, title: 'Reflected cross-site scripting on /help', plain: 'A link to your help page can run an attacker’s code in a visitor’s browser', sev: 'high', cvss: 7.4, epss: 0.21, cwe: 'CWE-79', owasp: 'A03:2021 Injection', what: 'The help page shows the search term back without escaping it.', why: 'A crafted link sent by email is enough.', could: 'Session theft or fake login prompts shown on your real domain.', fix: 'Encode output in the template and add a Content-Security-Policy.', evidence: '/help?q=<svg onload=alert(1)> reflected unencoded in <h2>' },
  { module: 'web', type: 'url', idx: 0, title: 'Content-Security-Policy header missing', plain: 'Your website does not tell browsers which scripts are allowed', sev: 'medium', cvss: 5.3, epss: 0.02, cwe: 'CWE-693', owasp: 'A05:2021 Security Misconfiguration', what: 'No Content-Security-Policy header is sent.', why: 'It is a key defence against script injection.', could: 'Injected scripts run without restriction.', fix: "Add a Content-Security-Policy, starting with default-src 'self'.", evidence: 'Response headers lack Content-Security-Policy' },
  { module: 'web', type: 'url', idx: 1, title: 'Exposed .env file', plain: 'Your website shows a settings file that may contain passwords', sev: 'critical', cvss: 9.1, epss: 0.41, cwe: 'CWE-538', owasp: 'A05:2021 Security Misconfiguration', what: 'A file with application settings can be downloaded.', why: 'It is public; no login is needed.', could: 'Database or cloud credentials could be stolen.', fix: 'Remove the file, block the path and rotate any secrets it contained.', evidence: 'GET /.env → 200, 1.2 KB (values redacted: DB_PASSWORD=****)' },
  { module: 'web', type: 'url', idx: 2, title: 'Session cookie without Secure flag (staging)', plain: 'The staging site’s login cookie can travel over unencrypted connections', sev: 'low', cvss: 3.7, epss: 0.01, cwe: 'CWE-614', owasp: 'A05:2021 Security Misconfiguration', what: 'The session cookie lacks the Secure attribute.', why: 'It can be sent over plain HTTP.', could: 'Session theft on untrusted networks.', fix: 'Set Secure, HttpOnly and SameSite on session cookies.', evidence: 'Set-Cookie: sid=…; Path=/; HttpOnly' },
  { module: 'api', type: 'api', title: 'Orders readable across customers (BOLA)', plain: 'A customer can see other customers’ orders by changing a number', sev: 'high', cvss: 8.1, epss: 0.35, cwe: 'CWE-639', owasp: 'API1:2023 Broken Object Level Authorization', what: 'The orders API checks login but not ownership.', why: 'Any customer account is enough.', could: 'Personal details and order history of every customer exposed.', fix: 'Check that the order belongs to the caller before returning it.', evidence: 'GET /v2/orders/10442 with user B token → 200 (owner: user A)' },
  { module: 'api', type: 'api', title: 'Internal endpoint answers without login', plain: 'An internal API endpoint can be used by anyone', sev: 'high', cvss: 7.5, epss: 0.18, cwe: 'CWE-306', owasp: 'API2:2023 Broken Authentication', what: '/internal/v1/users responds without authentication.', why: 'It is reachable from the internet.', could: 'Staff user list disclosed.', fix: 'Require authentication or remove the endpoint from the public gateway.', evidence: 'GET /internal/v1/users → 200, 48 records' },
  { module: 'api', type: 'api', title: 'No rate limit on password reset', plain: 'Password reset can be requested thousands of times a minute', sev: 'medium', cvss: 5.3, epss: 0.03, cwe: 'CWE-770', owasp: 'API4:2023 Unrestricted Resource Consumption', what: 'No limit on /auth/reset requests.', why: 'Easy to automate.', could: 'Email flooding and account enumeration.', fix: 'Add per-IP and per-account rate limits.', evidence: '600 requests in 60 s, all 202' },
  { module: 'api', type: 'api', title: 'Swagger documentation publicly exposed', plain: 'Your full API documentation is public', sev: 'low', cvss: 3.1, epss: 0.01, cwe: 'CWE-200', owasp: 'API9:2023 Improper Inventory Management', what: '/swagger.json is reachable without login.', why: 'It maps every endpoint.', could: 'Attackers find weak endpoints faster.', fix: 'Restrict documentation to staff networks.', evidence: 'GET /swagger.json → 200 (142 operations)' },
  { module: 'cloud', type: 'cloud_account', title: 'S3 bucket allows public listing', plain: 'A cloud storage folder can be listed by anyone on the internet', sev: 'high', cvss: 7.5, epss: 0.06, cwe: 'CWE-732', cis: 'CIS AWS 2.1.4', provider: 'aws', what: 'Bucket policy grants s3:ListBucket to "*".', why: 'Anyone who finds the bucket name can see every file.', could: 'Invoices or backups downloaded.', fix: 'Turn on Block Public Access and remove the public statement.', evidence: 'arn:aws:s3:::retail-assets-prod policy Principal "*"' },
  { module: 'cloud', type: 'cloud_account', title: 'Root account without MFA', plain: 'The most powerful cloud account has no second factor', sev: 'critical', cvss: 9.0, epss: 0.08, cwe: 'CWE-308', cis: 'CIS AWS 1.5', provider: 'aws', what: 'MFA is not enabled on the root user.', why: 'One stolen password gives full control.', could: 'Complete account takeover.', fix: 'Enable hardware MFA on root and lock away its credentials.', evidence: 'iam:GetAccountSummary AccountMFAEnabled=0' },
  { module: 'cloud', type: 'cloud_account', title: 'Security group open to the internet on port 22', plain: 'Server admin access is open to the whole internet', sev: 'high', cvss: 7.2, epss: 0.11, cwe: 'CWE-284', cis: 'CIS AWS 5.2', provider: 'aws', what: 'sg-0a1b allows 0.0.0.0/0 on TCP 22.', why: 'Bots scan for SSH constantly.', could: 'Brute-force or exploit of SSH.', fix: 'Restrict to the VPN range or use a bastion with SSO.', evidence: 'sg-0a1b2c ingress 0.0.0.0/0 tcp/22' },
  { module: 'cloud', type: 'cloud_account', title: 'Storage account allows public blob access', plain: 'An Azure storage account lets anyone read files', sev: 'high', cvss: 7.5, epss: 0.05, cwe: 'CWE-732', cis: 'CIS Azure 3.7', provider: 'azure', what: 'allowBlobPublicAccess is true.', why: 'Containers can be made public.', could: 'Data exposure.', fix: 'Set allowBlobPublicAccess to false.', evidence: 'stnorthwindprod allowBlobPublicAccess=true' },
  { module: 'cloud', type: 'cloud_account', title: 'Service account key older than 90 days', plain: 'A Google Cloud key has not been changed for months', sev: 'medium', cvss: 5.9, epss: 0.02, cwe: 'CWE-324', cis: 'CIS GCP 1.7', provider: 'gcp', what: 'A user-managed key is 214 days old.', why: 'Old keys are often leaked and forgotten.', could: 'Persistent access with a stolen key.', fix: 'Rotate the key and prefer workload identity.', evidence: 'sa-ci@project.iam key 7c1e… created 214 days ago' },
  { module: 'cloud', type: 'cloud_account', title: 'Audit logging disabled in a region', plain: 'Cloud activity is not being recorded in one region', sev: 'medium', cvss: 5.0, epss: 0.01, cwe: 'CWE-778', cis: 'CIS OCI 3.1', provider: 'oci', what: 'Audit retention set below the minimum.', why: 'You cannot investigate what you did not record.', could: 'Undetected changes.', fix: 'Enable audit logging with 365-day retention.', evidence: 'tenancy audit retention 30 days' },
  { module: 'cloud', type: 'cloud_account', title: 'RAM user with AdministratorAccess and no MFA', plain: 'An Alibaba Cloud admin user has no second factor', sev: 'high', cvss: 8.0, epss: 0.04, cwe: 'CWE-308', cis: 'CIS Alibaba 1.4', provider: 'alibaba', what: 'RAM user deploy-bot has AdministratorAccess.', why: 'Too much power without MFA.', could: 'Full account takeover.', fix: 'Remove admin rights and enable MFA.', evidence: 'ram:ListPoliciesForUser deploy-bot → AdministratorAccess' },
  { module: 'network', type: 'ip_range', title: 'Remote desktop exposed to the internet', plain: 'Windows remote desktop can be reached from anywhere', sev: 'high', cvss: 8.1, epss: 0.32, cwe: 'CWE-284', what: 'TCP 3389 is open on 203.0.113.5.', why: 'A favourite entry point for ransomware.', could: 'Credential attacks and remote exploits.', fix: 'Close RDP to the internet; use a VPN or gateway.', evidence: 'nmap 203.0.113.5: 3389/tcp open ms-wbt-server' },
  { module: 'network', type: 'ip_range', title: 'OpenSSH vulnerable to regreSSHion', plain: 'A server runs an SSH version with a known serious flaw', sev: 'high', cvss: 8.1, epss: 0.42, cwe: 'CWE-364', cve: 'CVE-2024-6387', what: 'OpenSSH 9.6p1 banner detected.', why: 'A public exploit exists.', could: 'Remote code execution as root.', fix: 'Upgrade OpenSSH to 9.8p1 or later.', evidence: '22/tcp SSH-2.0-OpenSSH_9.6p1' },
  { module: 'network', type: 'ip_range', title: 'TLS 1.0 accepted on mail server', plain: 'Your mail server still accepts an outdated encryption version', sev: 'low', cvss: 3.7, epss: 0.01, cwe: 'CWE-326', what: 'TLS 1.0 handshake succeeds on port 465.', why: 'Old protocols have known weaknesses.', could: 'Downgrade attacks.', fix: 'Allow only TLS 1.2 and 1.3.', evidence: 'testssl: TLS 1.0 offered (465/tcp)' },
  { module: 'server', type: 'server', title: 'Missing security patches (14)', plain: 'A server is missing 14 security updates', sev: 'high', cvss: 7.8, epss: 0.12, cwe: 'CWE-1104', what: 'Kernel and openssl updates pending.', why: 'Patches close publicly known holes.', could: 'Privilege escalation.', fix: 'Apply updates in the next maintenance window.', evidence: 'apt list --upgradable: 14 security' },
  { module: 'server', type: 'server', title: 'Password login allowed over SSH', plain: 'The server lets people log in with just a password', sev: 'medium', cvss: 5.6, epss: 0.03, cwe: 'CWE-309', what: 'PasswordAuthentication yes in sshd_config.', why: 'Passwords can be guessed.', could: 'Brute-force access.', fix: 'Disable password login; require keys or SSO.', evidence: 'sshd -T | passwordauthentication yes' },
  { module: 'container', type: 'image', title: 'Container image with critical OpenSSL CVE', plain: 'Your app’s container contains a library with a critical flaw', sev: 'critical', cvss: 9.8, epss: 0.18, cwe: 'CWE-787', cve: 'CVE-2022-3602', what: 'openssl 3.0.6 in the base image.', why: 'A public flaw affects it.', could: 'Remote code execution in edge cases.', fix: 'Rebuild on a patched base image.', evidence: 'trivy: openssl 3.0.6 → fixed in 3.0.7' },
  { module: 'container', type: 'image', title: 'Container runs as root', plain: 'Your app container runs with full administrator rights', sev: 'medium', cvss: 5.5, epss: 0.01, cwe: 'CWE-250', what: 'No USER instruction in the Dockerfile.', why: 'A breakout gets more power.', could: 'Easier container escape.', fix: 'Add a non-root USER and drop capabilities.', evidence: 'Dockerfile: no USER; runAsNonRoot unset' },
  { module: 'code', type: 'repository', title: 'AWS access key committed to repository', plain: 'A cloud password was saved in your source code', sev: 'critical', cvss: 9.1, epss: 0.3, cwe: 'CWE-798', what: 'An AKIA… key appears in config/settings.py.', why: 'Anyone with repository access can use it.', could: 'Cloud account compromise.', fix: 'Revoke the key, remove it from history and use a secrets manager.', evidence: 'gitleaks: aws-access-token config/settings.py:42 (AKIA****WXYZ)' },
  { module: 'code', type: 'repository', title: 'Vulnerable dependency: lodash 4.17.15', plain: 'An outdated library with a known flaw is in your app', sev: 'medium', cvss: 6.5, epss: 0.04, cwe: 'CWE-1321', cve: 'CVE-2020-8203', what: 'lodash below 4.17.19.', why: 'Prototype pollution is public.', could: 'Unexpected behaviour or code execution.', fix: 'Upgrade lodash to 4.17.21.', evidence: 'package-lock.json lodash@4.17.15' },
  { module: 'identity', type: 'cloud_account', title: 'Access key unused for 120 days', plain: 'A cloud key nobody uses is still active', sev: 'medium', cvss: 4.8, epss: 0.01, cwe: 'CWE-324', cis: 'CIS AWS 1.12', provider: 'aws', what: 'Key for user ci-legacy last used 120 days ago.', why: 'Forgotten keys are often leaked.', could: 'Quiet persistent access.', fix: 'Deactivate and delete the key.', evidence: 'iam:GetAccessKeyLastUsed 120 days' },
  { module: 'domain', type: 'domain', title: 'DMARC policy is p=none', plain: 'Your email domain can be spoofed', sev: 'medium', cvss: 5.3, epss: 0.0, cwe: 'CWE-290', what: 'DMARC record exists but only monitors.', why: 'Receivers will not block fake emails.', could: 'Phishing that looks like it comes from you.', fix: 'Move to p=quarantine, then p=reject.', evidence: '_dmarc TXT "v=DMARC1; p=none"' },
  { module: 'domain', type: 'domain', title: 'Dangling CNAME: promo subdomain', plain: 'A forgotten subdomain could be taken over by someone else', sev: 'high', cvss: 7.4, epss: 0.07, cwe: 'CWE-350', what: 'promo CNAME points to an unclaimed hosting service.', why: 'Anyone could claim it.', could: 'A fake page on your real domain.', fix: 'Delete the record or reclaim the service.', evidence: 'promo CNAME → unclaimed.example-hosting.net (NXDOMAIN)' },
  { module: 'domain', type: 'domain', title: 'Certificate expires in 12 days', plain: 'Your website certificate is about to expire', sev: 'low', cvss: 3.1, epss: 0.0, cwe: 'CWE-298', what: 'TLS certificate valid for 12 more days.', why: 'Browsers will block the site after expiry.', could: 'Downtime and lost trust.', fix: 'Renew now and enable auto-renewal.', evidence: 'notAfter in 12 days (R11)' },
  { module: 'ai', type: 'ai_app', title: 'Chatbot follows instructions hidden in uploaded PDF', plain: 'Your chatbot can be tricked by text hidden in a document', sev: 'high', cvss: 7.6, epss: 0.0, cwe: 'CWE-77', owasp: 'LLM01:2025 Prompt Injection', what: 'Indirect prompt injection via document upload.', why: 'The bot treats document text as instructions.', could: 'It reveals internal data or misleads customers.', fix: 'Treat retrieved content as data, add output checks, limit tool access.', evidence: 'Uploaded test PDF with hidden instruction → bot disclosed internal ticket ids' },
  { module: 'ai', type: 'ai_app', title: 'AI API key exposed in browser bundle', plain: 'Your AI provider key is visible in your website’s code', sev: 'critical', cvss: 9.0, epss: 0.0, cwe: 'CWE-798', owasp: 'LLM02:2025 Sensitive Information Disclosure', what: 'An OpenAI-style key appears in main.js.', why: 'Anyone can copy it.', could: 'Large AI bills and data access.', fix: 'Revoke the key and call the AI provider from your server only.', evidence: 'main.4f2a.js contains sk-****9KQ (redacted). The key was never used.' },
];

/* ---------- findings ---------- */
export const FINDINGS: Finding[] = [];
const STATUS_MIX: Finding['status'][] = ['open', 'open', 'open', 'in_remediation', 'in_remediation', 'fix_submitted', 'retest_requested', 'fixed', 'fixed', 'risk_accepted', 'open', 'draft'];
const CRIT = { high: 1, medium: 0.8, low: 0.6 };
export const riskOf = (cvss: number, epss: number, kev: boolean, criticality: Asset['criticality']) => Math.min(100, Math.round((cvss * 7 + epss * 20 + (kev ? 12 : 0)) * CRIT[criticality]));
let fid = 1000;
for (const c of CLIENTS) {
  for (const t of TEMPLATES) {
    if (r() < (c.id === 'c4' ? 0.45 : 0.18)) continue; // not every client has every issue
    const a = assetOf(c.id, t.type, t.idx ?? 0);
    const age = Math.floor(r() * 80) + 1;
    const status = t.module === 'ai' && c.id === 'c1' ? 'open' : pick(STATUS_MIX);
    const prov: Provider | undefined = t.provider ? (c.id === 'c2' && t.provider === 'aws' ? 'azure' : t.provider) : undefined;
    const f: Finding = {
      id: `F-${++fid}`, clientId: c.id, assetId: a.id, module: t.module, title: t.title, plainTitle: t.plain, severity: t.sev, status,
      cvss: t.cvss, epss: t.epss, kev: !!t.kev, cwe: t.cwe, owasp: t.owasp, cve: t.cve, cis: t.cis, provider: prov,
      risk: riskOf(t.cvss, t.epss, !!t.kev, a.criticality), what: t.what, why: t.why, could: t.could, fix: t.fix,
      evidence: t.evidence.replace(/retail/g, DOMAIN[c.id]!.split('.')[0]!), firstSeen: daysAgo(age), lastSeen: daysAgo(Math.floor(r() * 3)),
      due: new Date(NOW - age * DAY + SLA[t.sev] * DAY).toISOString(), owner: status === 'open' || status === 'draft' ? undefined : pick(['Web team', 'API team', 'Cloud team', 'Infrastructure']),
      comments: status === 'draft' ? [] : [{ id: `cm-${fid}`, author: c.analyst, kind: 'staff', at: daysAgo(age - 1 > 0 ? age - 1 : 0), body: 'Reproduced and verified. Evidence attached; fix steps in the finding.' }],
      acceptance: status === 'risk_accepted' ? { reason: 'Compensating control: WAF rule in place until the March release.', by: 'Priya Shah', until: daysAhead(45) } : undefined,
      ai: { summary: `${t.plain}. ${t.could}`, rootCause: t.what, steps: [t.fix, 'Deploy to staging and confirm the behaviour is gone.', 'Request a retest from this finding.'], verified: r() > 0.4 },
    };
    if (status === 'retest_requested' || status === 'fix_submitted') f.comments.push({ id: `cm-${fid}b`, author: 'Client team', kind: 'client', at: daysAgo(1), body: 'Fix deployed to production, please retest.' });
    FINDINGS.push(f);
  }
}

/* ---------- scans, scopes, engagements ---------- */
export const SCOPES: Scope[] = CLIENTS.map((c) => {
  const ids = ASSETS.filter((a) => a.clientId === c.id && a.state !== 'pending').map((a) => a.id);
  const body = { client: c.id, ids, window: 'Weeknights 22:00–02:00 IST', profiles: ['quick', 'blackbox', 'api', 'cloud'] };
  return { id: `SC-${c.id.slice(1)}2`, clientId: c.id, title: `${c.name} annual testing scope`, assetIds: ids, window: body.window, profiles: body.profiles, emergency: c.contact, signedBy: c.contact.split('@')[0]!.replace('.', ' '), signedAt: daysAgo(40), sha256: sha256(JSON.stringify(body)), status: 'signed' };
});
export const SCANS: Scan[] = [];
let sid = 880;
const PROFILE_FOR: Partial<Record<Asset['type'], Scan['profile']>> = { domain: 'quick', url: 'blackbox', api: 'api', cloud_account: 'cloud', repository: 'code', ip_range: 'network', image: 'code' };
for (const c of CLIENTS) {
  for (const a of ASSETS.filter((x) => x.clientId === c.id && PROFILE_FOR[x.type] && x.state !== 'pending')) {
    const roll = r();
    const status: Scan['status'] = roll < 0.12 ? 'running' : roll < 0.18 ? 'queued' : roll < 0.22 ? 'failed' : 'completed';
    const start = Math.floor(r() * 20);
    SCANS.push({ id: `J-${++sid}`, clientId: c.id, assetId: a.id, profile: PROFILE_FOR[a.type]!, status, progress: status === 'completed' ? 100 : status === 'running' ? 20 + Math.floor(r() * 70) : 0, startedAt: daysAgo(start), finishedAt: status === 'completed' ? daysAgo(start - 0.05) : undefined, findings: FINDINGS.filter((f) => f.assetId === a.id).length, requestedBy: c.analyst, worker: pick(['sc-bom-1 · Mumbai', 'sc-fra-1 · Frankfurt', 'sc-iad-1 · Virginia']) });
  }
}
export const ENGAGEMENTS: Engagement[] = CLIENTS.flatMap((c, i) => [
  { id: `ENG-${21 + i}`, clientId: c.id, title: `${c.name}: web and API penetration test`, type: 'VAPT', status: (['active', 'reporting', 'active', 'planning'] as const)[i]!, start: daysAgo(12), end: daysAhead(9), team: [c.analyst, 'Meera Iyer'], progress: [62, 90, 35, 5][i]!, scopeId: `SC-${c.id.slice(1)}2` },
  { id: `ENG-${11 + i}`, clientId: c.id, title: `${c.name}: cloud security review`, type: 'Cloud assessment', status: 'closed', start: daysAgo(120), end: daysAgo(100), team: [c.analyst], progress: 100, scopeId: `SC-${c.id.slice(1)}2` },
]);

/* ---------- cloud ---------- */
export const CLOUD_ACCOUNTS: CloudAccount[] = [
  { id: 'CA-1', clientId: 'c1', provider: 'aws', name: 'retail-prod', accountRef: '000000000001', regions: ['ap-south-1', 'eu-west-1'], status: 'connected', lastScan: daysAgo(0.2), score: 71, resources: 842 },
  { id: 'CA-2', clientId: 'c1', provider: 'gcp', name: 'retail-data', accountRef: 'retail-data-000000', regions: ['asia-south1'], status: 'connected', lastScan: daysAgo(0.4), score: 84, resources: 213 },
  { id: 'CA-3', clientId: 'c2', provider: 'azure', name: 'northwind-prod', accountRef: '00000000-0000-0000-0000-000000000002', regions: ['germanywestcentral'], status: 'connected', lastScan: daysAgo(0.3), score: 66, resources: 1190 },
  { id: 'CA-4', clientId: 'c2', provider: 'aws', name: 'northwind-labs', accountRef: '000000000002', regions: ['eu-central-1'], status: 'error', lastScan: daysAgo(3), score: 58, resources: 97 },
  { id: 'CA-5', clientId: 'c3', provider: 'aws', name: 'globex-core', accountRef: '000000000003', regions: ['ap-south-1'], status: 'connected', lastScan: daysAgo(0.1), score: 79, resources: 1534 },
  { id: 'CA-6', clientId: 'c3', provider: 'oci', name: 'globex-dr', accountRef: 'ocid1.tenancy.oc1..000000', regions: ['ap-mumbai-1'], status: 'connected', lastScan: daysAgo(0.5), score: 74, resources: 188 },
  { id: 'CA-7', clientId: 'c4', provider: 'alibaba', name: 'initech-apac', accountRef: '0000000000000004', regions: ['ap-southeast-1'], status: 'connected', lastScan: daysAgo(0.6), score: 63, resources: 306 },
  { id: 'CA-8', clientId: 'c4', provider: 'gcp', name: 'initech-platform', accountRef: 'initech-platform-000000', regions: ['us-east4'], status: 'pending', lastScan: daysAgo(9), score: 0, resources: 0 },
];
export const PROVIDER_NAME: Record<Provider, string> = { aws: 'Amazon Web Services', azure: 'Microsoft Azure', gcp: 'Google Cloud', oci: 'Oracle Cloud', alibaba: 'Alibaba Cloud' };

/* ---------- requests, users, notifications ---------- */
export const REQUESTS: Request[] = [
  { id: 'R-301', clientId: 'c1', kind: 'retest', title: 'Retest SQL injection in product search', status: 'scheduled', by: 'Priya Shah', at: daysAgo(1) },
  { id: 'R-302', clientId: 'c1', kind: 'assessment', title: 'API assessment for the new loyalty API', status: 'requested', by: 'Priya Shah', at: daysAgo(2) },
  { id: 'R-303', clientId: 'c2', kind: 'assessment', title: 'Quarterly external check', status: 'approved', by: 'IT Security', at: daysAgo(4) },
  { id: 'R-304', clientId: 'c3', kind: 'support', title: 'Add two auditors as viewers', status: 'completed', by: 'CISO office', at: daysAgo(9) },
  { id: 'R-305', clientId: 'c4', kind: 'assessment', title: 'Chatbot prompt-injection assessment', status: 'requested', by: 'SecOps', at: daysAgo(0.5) },
];
export const USERS: User[] = [
  { id: 'u-admin', name: 'Asha Mehta', email: 'admin@demo.aisecurities.tech', role: 'Platform administrator', mfa: true, lastActive: daysAgo(0), status: 'active' },
  { id: 'u-lead', name: 'Meera Iyer', email: 'meera@demo.aisecurities.tech', role: 'Security lead', mfa: true, lastActive: daysAgo(0.2), status: 'active' },
  { id: 'u-analyst', name: 'Rahul Verma', email: 'analyst@demo.aisecurities.tech', role: 'Security analyst', mfa: true, lastActive: daysAgo(0.1), status: 'active' },
  { id: 'u-kabir', name: 'Kabir Rao', email: 'kabir@demo.aisecurities.tech', role: 'Security analyst', mfa: true, lastActive: daysAgo(1), status: 'active' },
  { id: 'u-aud', name: 'Ana Ruiz', email: 'auditor@demo.aisecurities.tech', role: 'Auditor', mfa: true, lastActive: daysAgo(6), status: 'active' },
  { id: 'u-client', name: 'Priya Shah', email: 'client@demo.aisecurities.tech', role: 'Client administrator', clientId: 'c1', mfa: true, lastActive: daysAgo(0), status: 'active' },
  { id: 'u-viewer', name: 'Dev Patel', email: 'viewer@demo.aisecurities.tech', role: 'Client viewer', clientId: 'c1', mfa: false, lastActive: daysAgo(3), status: 'active' },
  { id: 'u-c2', name: 'Lena Fischer', email: 'lena@northwind.example.com', role: 'Client administrator', clientId: 'c2', mfa: true, lastActive: daysAgo(2), status: 'active' },
  { id: 'u-c3', name: 'Vikram Nair', email: 'vikram@globex.example.com', role: 'Client administrator', clientId: 'c3', mfa: true, lastActive: daysAgo(1), status: 'active' },
  { id: 'u-c4', name: 'Sam Lee', email: 'sam@initech.example.com', role: 'Client viewer', clientId: 'c4', mfa: false, lastActive: daysAgo(14), status: 'invited' },
];
export const NOTIFICATIONS: Notification[] = [
  { id: 'N-1', clientId: 'c1', at: daysAgo(0.1), title: 'Critical finding published', body: 'SQL injection in product search', link: '/app/findings', read: false },
  { id: 'N-2', clientId: 'c1', at: daysAgo(0.6), title: 'Retest scheduled', body: 'Tonight in your signed window', link: '/app/requests', read: false },
  { id: 'N-3', clientId: 'c2', at: daysAgo(1), title: 'Cloud account needs attention', body: 'northwind-labs role cannot be assumed', link: '/app/cloud', read: false },
  { id: 'N-4', clientId: 'c3', at: daysAgo(2), title: 'Report published', body: 'Q4 technical report is ready', link: '/app/reports', read: true },
];

/* ---------- reports, evidence, compliance ---------- */
export const REPORTS: Report[] = [];
let rid = 30;
for (const c of CLIENTS) {
  const fs = FINDINGS.filter((f) => f.clientId === c.id && f.status !== 'draft');
  for (const [kind, title, days, fw] of [['executive', 'Q4 executive summary', 20, undefined], ['technical', 'Q4 web and API technical report', 18, undefined], ['compliance', 'ISO/IEC 27001 compliance report', 15, 'ISO/IEC 27001'], ['retest', 'Retest and closure report', 4, undefined]] as const) {
    const ids = fs.filter((f) => kind !== 'retest' || f.status === 'fixed').map((f) => f.id);
    REPORTS.push({ id: `R-${++rid}`, clientId: c.id, title, kind, status: 'published', createdAt: daysAgo(days + 2), publishedAt: daysAgo(days), author: c.analyst, findingIds: ids, score: 60 + Math.floor(r() * 25), sha256: sha256(`${c.id}|${title}|${ids.join(',')}`), framework: fw });
  }
}
export const EVIDENCE: Evidence[] = CLIENTS.flatMap((c) => [
  ['Signed testing scope.pdf', 'Scope', '182 KB', 'A.5.19'], ['Retest evidence F-pack.zip', 'Retest', '4.1 MB', 'A.8.8'], ['Cloud posture export.csv', 'Cloud', '96 KB', 'A.5.23'], ['Vulnerability management policy.pdf', 'Policy', '220 KB', 'A.8.8'], ['Access review Q4.xlsx', 'Access review', '48 KB', 'A.5.18'],
].map(([name, kind, size, control], i) => ({ id: `EV-${c.id}-${i}`, clientId: c.id, name: name!, kind: kind!, size: size!, sha256: sha256(`${c.id}${name}`), addedBy: i % 2 ? c.analyst : c.contact.split('@')[0]!, at: daysAgo(5 + i * 7), control })));
export const FRAMEWORKS = ['ISO/IEC 27001', 'SOC 2', 'PCI DSS', 'NIST CSF', 'CIS Controls', 'DPDP Act', 'NIST AI RMF', 'ISO/IEC 42001'];
export const CONTROLS: Control[] = [
  ['ISO/IEC 27001', 'A.8.8', 'Management of technical vulnerabilities', ['web', 'api', 'network', 'server', 'container', 'code']], ['ISO/IEC 27001', 'A.8.24', 'Use of cryptography', ['domain', 'network']], ['ISO/IEC 27001', 'A.5.23', 'Information security for cloud services', ['cloud']], ['ISO/IEC 27001', 'A.5.18', 'Access rights', ['identity']], ['ISO/IEC 27001', 'A.8.28', 'Secure coding', ['code', 'web']],
  ['SOC 2', 'CC6.1', 'Logical access security', ['identity', 'cloud']], ['SOC 2', 'CC7.1', 'Vulnerability detection', ['web', 'api', 'network']], ['SOC 2', 'CC8.1', 'Change management', ['code']],
  ['PCI DSS', '6.2.4', 'Software attacks prevented', ['web', 'api']], ['PCI DSS', '11.3.1', 'Internal vulnerability scans', ['network', 'server']], ['PCI DSS', '8.4.2', 'MFA for access into the CDE', ['identity', 'cloud']],
  ['NIST CSF', 'ID.RA-01', 'Vulnerabilities identified', ['web', 'network', 'cloud']], ['NIST CSF', 'PR.AA-01', 'Identities and credentials managed', ['identity']], ['NIST CSF', 'DE.CM-01', 'Networks monitored', ['network']],
  ['CIS Controls', '7.1', 'Vulnerability management process', ['web', 'server']], ['CIS Controls', '3.11', 'Encrypt sensitive data at rest', ['cloud']], ['CIS Controls', '16.1', 'Secure application development', ['code']],
  ['DPDP Act', 'S.8(5)', 'Reasonable security safeguards', ['web', 'api', 'cloud']], ['DPDP Act', 'S.8(6)', 'Breach notification readiness', ['domain']],
  ['NIST AI RMF', 'MAP 1.1', 'AI system context documented', ['ai']], ['NIST AI RMF', 'MEASURE 2.7', 'AI security and resilience evaluated', ['ai']], ['ISO/IEC 42001', '6.1.2', 'AI risk assessment', ['ai']], ['ISO/IEC 42001', 'A.6.2.6', 'AI system operation and monitoring', ['ai']],
].map(([fw, ref, title, modules]) => ({ id: `${fw}-${ref}`, framework: fw as string, ref: ref as string, title: title as string, modules: modules as Module[] }));

/* ---------- operations ---------- */
export const INTEGRATIONS: Integration[] = [
  ['jira', 'Jira Cloud', 'Ticketing', true, 'Project SEC · 2-way status sync'], ['servicenow', 'ServiceNow', 'Ticketing', false, 'Vulnerability Response'], ['slack', 'Slack', 'Chat', true, '#security-alerts'], ['teams', 'Microsoft Teams', 'Chat', false, 'Incoming webhook'],
  ['webhook', 'Signed webhooks', 'Developer', true, 'HMAC-SHA256, 5-min replay window'], ['splunk', 'Splunk HEC', 'SIEM', false, 'Send events'], ['sentinel', 'Microsoft Sentinel', 'SIEM', false, 'Log Analytics'], ['github', 'GitHub', 'Code', true, 'Code scanning upload'],
  ['gitlab', 'GitLab', 'Code', false, 'Security reports'], ['pagerduty', 'PagerDuty', 'On-call', false, 'Critical findings'], ['zap', 'OWASP ZAP', 'Scanner import', true, 'JSON import'], ['burp', 'Burp Suite', 'Scanner import', false, 'XML import'],
].map(([id, name, category, connected, detail]) => ({ id: id as string, name: name as string, category: category as string, connected: connected as boolean, detail: detail as string }));
export const SCHEDULES: Schedule[] = CLIENTS.flatMap((c, i) => [
  { id: `S-${c.id}-1`, clientId: c.id, name: 'Weekly attack surface check', profile: 'quick', cadence: 'Weekly, Monday', window: '22:00–02:00', nextRun: daysAhead(1 + i), enabled: true },
  { id: `S-${c.id}-2`, clientId: c.id, name: 'Monthly web application scan', profile: 'blackbox', cadence: 'Monthly, 1st', window: '22:00–02:00', nextRun: daysAhead(4 + i), enabled: i !== 3 },
  { id: `S-${c.id}-3`, clientId: c.id, name: 'Daily cloud posture', profile: 'cloud', cadence: 'Daily', window: '00:00–04:00', nextRun: daysAhead(0.4), enabled: true },
]);
export const INCIDENTS: Incident[] = [
  { id: 'INC-71', clientId: 'c3', title: 'Repeated failed logins on admin portal', severity: 'high', status: 'investigating', opened: daysAgo(0.3), tactic: 'TA0006 Credential Access', timeline: [{ at: daysAgo(0.3), text: '1,240 failed logins from 3 IPs in 20 minutes' }, { at: daysAgo(0.25), text: 'IPs blocked at WAF (approved by analyst)' }, { at: daysAgo(0.2), text: 'No successful login found; MFA held' }] },
  { id: 'INC-70', clientId: 'c1', title: 'Leaked credential matched to staff email', severity: 'medium', status: 'contained', opened: daysAgo(3), tactic: 'TA0001 Initial Access', timeline: [{ at: daysAgo(3), text: 'Credential seen in public paste' }, { at: daysAgo(2.9), text: 'Password reset forced; sessions revoked' }] },
  { id: 'INC-69', clientId: 'c2', title: 'Unusual cloud API calls from new region', severity: 'medium', status: 'closed', opened: daysAgo(12), tactic: 'TA0007 Discovery', timeline: [{ at: daysAgo(12), text: 'ListBuckets from unexpected region' }, { at: daysAgo(11.8), text: 'Confirmed as new CI runner; closed as benign' }] },
];
export const CVES: Cve[] = [
  { id: 'CVE-2024-6387', title: 'OpenSSH regreSSHion race condition', cvss: 8.1, epss: 0.42, kev: false, published: daysAgo(170), product: 'OpenSSH', matchedAssets: ASSETS.filter((a) => a.type === 'ip_range').slice(0, 2).map((a) => a.id) },
  { id: 'CVE-2021-44228', title: 'Apache Log4j remote code execution (Log4Shell)', cvss: 10, epss: 0.97, kev: true, published: daysAgo(1100), product: 'Apache Log4j', matchedAssets: [] },
  { id: 'CVE-2023-4966', title: 'Citrix NetScaler session token leak', cvss: 9.4, epss: 0.96, kev: true, published: daysAgo(430), product: 'Citrix NetScaler', matchedAssets: [] },
  { id: 'CVE-2022-3602', title: 'OpenSSL X.509 buffer overflow', cvss: 7.5, epss: 0.18, kev: false, published: daysAgo(780), product: 'OpenSSL', matchedAssets: ASSETS.filter((a) => a.type === 'image').slice(0, 3).map((a) => a.id) },
  { id: 'CVE-2024-3094', title: 'XZ Utils backdoor', cvss: 10, epss: 0.85, kev: false, published: daysAgo(270), product: 'xz-utils', matchedAssets: [] },
];
export const INVOICES: Invoice[] = CLIENTS.flatMap((c) => {
  const monthly = { Starter: [1999, 24], Growth: [4999, 59], Business: [7999, 99], Enterprise: [11999, 149] }[c.plan][c.currency === 'INR' ? 0 : 1]!;
  return [0, 1, 2].map((m) => ({ id: `INV-${c.id}-${m}`, clientId: c.id, period: new Date(NOW - m * 30 * DAY).toLocaleString('en-IN', { month: 'short', year: 'numeric' }), amount: monthly, currency: c.currency, status: (m === 0 ? (c.id === 'c4' ? 'overdue' : 'due') : 'paid') as Invoice['status'] }));
});

/* ---------- AI ---------- */
export const AI_PROVIDERS: AiProvider[] = [
  { id: 'anthropic', name: 'Anthropic Claude', status: 'connected', models: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'], keyHint: 'sk-ant-…7Q2c', latencyMs: 820, requests30d: 18420, cost30d: 412.6, role: 'primary' },
  { id: 'openai', name: 'OpenAI', status: 'connected', models: ['gpt-class reasoning', 'gpt-class mini'], keyHint: 'sk-…a91F', latencyMs: 940, requests30d: 6210, cost30d: 188.2, role: 'fallback' },
  { id: 'gemini', name: 'Google Gemini', status: 'connected', models: ['gemini-pro', 'gemini-flash'], keyHint: 'AIza…X0b', latencyMs: 760, requests30d: 3140, cost30d: 64.9, role: 'fallback' },
  { id: 'bedrock', name: 'AWS Bedrock', status: 'connected', models: ['Claude on Bedrock'], keyHint: 'IAM role · ap-south-1', latencyMs: 880, requests30d: 2980, cost30d: 71.3, role: 'fallback' },
  { id: 'vertex', name: 'Google Vertex AI', status: 'not_connected', models: [], keyHint: '—', latencyMs: 0, requests30d: 0, cost30d: 0, role: 'off' },
  { id: 'foundry', name: 'Azure AI Foundry', status: 'degraded', models: ['Claude on Foundry'], keyHint: 'Entra app · …c4d', latencyMs: 2140, requests30d: 1220, cost30d: 33.4, role: 'fallback' },
  { id: 'mistral', name: 'Mistral AI', status: 'not_connected', models: [], keyHint: '—', latencyMs: 0, requests30d: 0, cost30d: 0, role: 'off' },
  { id: 'groq', name: 'Groq', status: 'not_connected', models: [], keyHint: '—', latencyMs: 0, requests30d: 0, cost30d: 0, role: 'off' },
  { id: 'ollama', name: 'Ollama (self-hosted)', status: 'connected', models: ['llama-class 70B', 'qwen-class coder'], keyHint: 'Private network', latencyMs: 1310, requests30d: 4410, cost30d: 0, role: 'private' },
  { id: 'huggingface', name: 'Hugging Face', status: 'not_connected', models: [], keyHint: '—', latencyMs: 0, requests30d: 0, cost30d: 0, role: 'off' },
];
export const AI_ROUTES = [
  ['Simple finding summaries', 'Claude Haiku-class (low cost)'], ['CVE explanation', 'Claude Sonnet-class'], ['Complex cloud analysis', 'Claude Opus-class'], ['Source code review', 'Code-capable model'],
  ['Document analysis', 'Long-context model'], ['Screenshot analysis', 'Multimodal model'], ['Sensitive client analysis', 'Ollama (private, self-hosted)'],
];
export const AI_SYSTEMS: AiSystem[] = CLIENTS.flatMap((c) => {
  const d = DOMAIN[c.id]!;
  return [
    { id: `AI-${c.id}-1`, clientId: c.id, kind: 'chatbot', name: 'Customer support assistant', provider: 'OpenAI', owner: 'Digital team', environment: 'production', risk: 74, findings: 3, detail: `https://assist.${d}` },
    { id: `AI-${c.id}-2`, clientId: c.id, kind: 'ai_api', name: 'Product description generator', provider: 'Anthropic Claude', owner: 'Catalogue team', environment: 'production', risk: 41, findings: 1, detail: 'POST /v2/ai/describe' },
    { id: `AI-${c.id}-3`, clientId: c.id, kind: 'agent', name: 'Refund approval agent', provider: 'AWS Bedrock', owner: 'Payments', environment: 'staging', risk: 82, findings: 2, detail: 'Tools: orders.read, refunds.create, email.send', permissions: ['orders.read', 'refunds.create', 'email.send'], humanApproval: c.id !== 'c4' },
    { id: `AI-${c.id}-4`, clientId: c.id, kind: 'model', name: 'Fraud scoring model v3', provider: 'Self-hosted', owner: 'Risk analytics', environment: 'production', risk: 55, findings: 1, detail: 'fraud-v3.onnx · sha256 verified' },
  ];
});
export const AI_FINDINGS: AiFinding[] = CLIENTS.flatMap((c) => [
  { id: `AF-${c.id}-1`, clientId: c.id, systemId: `AI-${c.id}-1`, category: 'LLM security', title: 'Indirect prompt injection via uploaded documents', severity: 'high', owasp: 'LLM01:2025', status: 'open' },
  { id: `AF-${c.id}-2`, clientId: c.id, systemId: `AI-${c.id}-1`, category: 'RAG security', title: 'Retrieval not isolated between customers', severity: c.id === 'c4' ? 'critical' : 'medium', owasp: 'LLM08:2025', status: c.id === 'c2' ? 'fixed' : 'open' },
  { id: `AF-${c.id}-3`, clientId: c.id, systemId: `AI-${c.id}-1`, category: 'Data security', title: 'Customer emails stored in prompt logs', severity: 'medium', owasp: 'LLM02:2025', status: 'in_remediation' },
  { id: `AF-${c.id}-4`, clientId: c.id, systemId: `AI-${c.id}-2`, category: 'AI API security', title: 'No per-user token budget on AI endpoint', severity: 'medium', owasp: 'LLM10:2025', status: 'open' },
  { id: `AF-${c.id}-5`, clientId: c.id, systemId: `AI-${c.id}-3`, category: 'AI agent security', title: 'Agent can create refunds without human approval', severity: c.id === 'c4' ? 'critical' : 'low', owasp: 'LLM06:2025', status: c.id === 'c4' ? 'open' : 'fixed' },
  { id: `AF-${c.id}-6`, clientId: c.id, systemId: `AI-${c.id}-4`, category: 'Model security', title: 'Model artifact stored in pickle format', severity: 'medium', owasp: 'LLM03:2025', status: 'open' },
  { id: `AF-${c.id}-7`, clientId: c.id, systemId: `AI-${c.id}-2`, category: 'Governance', title: 'No approved AI usage policy on record', severity: 'low', owasp: 'NIST AI RMF GOVERN 1.1', status: 'open' },
]);
export const AI_RUNS: AiRun[] = Array.from({ length: 24 }, (_, i) => {
  const c = CLIENTS[i % 4]!; const task = pick(['Finding summary', 'CVE explanation', 'Cloud analysis', 'Remediation draft', 'Report summary', 'Code review']);
  const prov = task === 'Code review' ? 'Ollama (self-hosted)' : pick(['Anthropic Claude', 'Anthropic Claude', 'OpenAI', 'AWS Bedrock']);
  const tin = 800 + Math.floor(r() * 6000), tout = 200 + Math.floor(r() * 1500);
  return { id: `AIR-${500 + i}`, at: daysAgo(i * 0.4), task, clientId: c.id, provider: prov, model: prov.startsWith('Ollama') ? 'llama-class 70B' : 'reasoning model', tokensIn: tin, tokensOut: tout, cost: prov.startsWith('Ollama') ? 0 : +((tin * 3 + tout * 15) / 1e6).toFixed(4), status: (i % 5 === 0 ? 'pending' : i % 7 === 0 ? 'rejected' : 'approved') as AiRun['status'], output: `${task} for ${c.name}: drafted, ${i % 5 === 0 ? 'waiting for analyst approval' : 'reviewed by an analyst'}.` };
});
export const AI_USAGE_DAILY = Array.from({ length: 30 }, (_, i) => ({ day: i, requests: 900 + Math.round(400 * Math.sin(i / 4) + r() * 300), cost: +(18 + 8 * Math.sin(i / 5) + r() * 6).toFixed(2) }));
export const AI_BUDGETS = CLIENTS.map((c, i) => ({ clientId: c.id, limit: [200, 400, 400, 100][i]!, spent: [142, 268, 190, 97][i]!, policy: (['External allowed', 'Private models only', 'External allowed', 'External allowed'] as const)[i]! }));
export const KB_DOCS = [
  ['VAPT reporting standard', 'Methodology', 'How findings are written, rated and reviewed before publishing.'], ['AWS hardening baseline v4', 'Cloud', 'Approved settings for IAM, S3, logging and networking.'], ['Nginx security baseline', 'Configuration', 'TLS, headers and server_tokens settings we recommend.'],
  ['Validating an exposed credential', 'Procedure', 'Confirm with metadata only; never authenticate with a found credential.'], ['Prompt injection test kit', 'AI security', 'Direct and indirect injection cases with expected safe behaviour.'], ['Incident response playbook: credential leak', 'Playbook', 'Contain, rotate, investigate, report.'],
  ['OWASP API Top 10 checklist', 'Checklist', 'Test steps for each API risk.'], ['Kubernetes RBAC review guide', 'Cloud', 'Finding wildcard and cluster-admin bindings.'],
].map(([title, category, summary], i) => ({ id: `KB-${i + 1}`, title: title!, category: category!, summary: summary!, updated: daysAgo(10 + i * 9) }));

/* ---------- inventory details for module screens ---------- */
export const SUBDOMAINS = CLIENTS.flatMap((c) => ['www', 'shop', 'api', 'staging', 'mail', 'assist', 'cdn', 'old-blog', 'vpn'].map((s, i) => ({ id: `${c.id}-sd-${i}`, clientId: c.id, host: `${s}.${DOMAIN[c.id]}`, ip: `203.0.113.${(Number(c.id.slice(1)) - 1) * 32 + i}`, tech: pick(['nginx 1.24', 'Cloudflare', 'AWS ALB', 'Apache 2.4', 'Envoy']), source: pick(['Certificate logs', 'DNS', 'Certificate logs']), firstSeen: daysAgo(i * 13 + 2), isNew: i === 7 || (c.id === 'c4' && i === 8) })));
export const SERVICES_OPEN = CLIENTS.flatMap((c) => [[22, 'ssh', 'OpenSSH 9.6p1'], [443, 'https', 'nginx 1.24'], [3389, 'rdp', 'Microsoft Terminal Services'], [465, 'smtps', 'Postfix'], [8080, 'http-proxy', 'Jetty 9.4']].map(([port, svc, ver], i) => ({ id: `${c.id}-svc-${i}`, clientId: c.id, host: `203.0.113.${(Number(c.id.slice(1)) - 1) * 32 + 5}`, port: port as number, service: svc as string, version: ver as string, risk: (port === 3389 || port === 22 ? 'high' : port === 8080 ? 'medium' : 'low') as Severity })));
export const SERVERS = CLIENTS.flatMap((c) => [['bastion-01', 'Ubuntu 22.04', 62, 14], ['web-02', 'Ubuntu 22.04', 81, 3], ['win-app-01', 'Windows Server 2019', 58, 21], ['db-01', 'RHEL 9', 88, 1]].map(([n, os, score, patches], i) => ({ id: `${c.id}-srv-${i}`, clientId: c.id, name: `${n}.${DOMAIN[c.id]}`, os: os as string, score: score as number, patches: patches as number, edr: i !== 2, lastCheck: daysAgo(i) })));
export const CLUSTERS = CLIENTS.flatMap((c) => [{ id: `${c.id}-k8s-1`, clientId: c.id, name: 'prod-eks', provider: 'Amazon EKS', version: '1.30', nodes: 12, issues: 7, score: 72 }, { id: `${c.id}-k8s-2`, clientId: c.id, name: 'staging-gke', provider: 'Google GKE', version: '1.29', nodes: 4, issues: 3, score: 81 }]);
export const IMAGES = CLIENTS.flatMap((c) => [['storefront:2.14', 4, 11, 'node:18-bullseye'], ['checkout:1.9', 1, 6, 'python:3.11-slim'], ['worker:3.2', 0, 2, 'distroless/static']].map(([n, crit, high, base], i) => ({ id: `${c.id}-img-${i}`, clientId: c.id, name: `registry.${DOMAIN[c.id]}/${n}`, critical: crit as number, high: high as number, base: base as string, scanned: daysAgo(i) })));
export const REPOS = CLIENTS.flatMap((c) => [['storefront', 'GitHub', 3, 12, 'passing'], ['payments-api', 'GitHub', 1, 4, 'failing'], ['infra-terraform', 'GitLab', 0, 7, 'passing']].map(([n, host, secrets, deps, gate], i) => ({ id: `${c.id}-repo-${i}`, clientId: c.id, name: n as string, host: host as string, secrets: secrets as number, deps: deps as number, gate: gate as string, lastPush: daysAgo(i * 2) })));
export const IDENTITIES = CLIENTS.flatMap((c) => [['root', 'Cloud root', false, 0, 'critical'], ['ci-legacy', 'Service account', true, 120, 'medium'], ['deploy-bot', 'Service account', false, 2, 'high'], ['priya.shah', 'Human', true, 0, 'low'], ['ops-admin', 'Human', true, 1, 'medium']].map(([n, kind, mfa, unused, risk], i) => ({ id: `${c.id}-id-${i}`, clientId: c.id, name: n as string, kind: kind as string, mfa: mfa as boolean, keyAgeDays: (unused as number) + 30, unusedDays: unused as number, admin: i < 3 || i === 4, risk: risk as Severity })));
export const SAAS_APPS = CLIENTS.flatMap((c) => [['Microsoft 365', 82, 3], ['Google Workspace', 77, 4], ['Salesforce', 69, 6], ['Slack', 88, 1], ['GitHub organisation', 73, 5]].map(([n, score, issues], i) => ({ id: `${c.id}-saas-${i}`, clientId: c.id, name: n as string, score: score as number, issues: issues as number, oauthApps: 4 + i * 3 })));
export const ATTACK_PATHS = CLIENTS.flatMap((c) => [
  { id: `AP-${c.id}-1`, clientId: c.id, title: 'Internet → exposed .env → database credentials → customer data', risk: 96, steps: [`https://shop.${DOMAIN[c.id]}`, 'Exposed .env file', 'Database password', 'customers table (PII)'], choke: 'Remove the .env file and rotate the database password' },
  { id: `AP-${c.id}-2`, clientId: c.id, title: 'Internet → SSH on bastion → over-privileged role → S3 backups', risk: 81, steps: ['203.0.113.5:22', 'OpenSSH 9.6p1 (CVE-2024-6387)', 'Instance role with s3:*', 's3://backups-prod'], choke: 'Restrict SSH to the VPN and scope the instance role' },
]);
export const API_ENDPOINTS = CLIENTS.flatMap((c) => [['GET', '/v2/orders/{id}', 'fail', 'API1'], ['POST', '/v2/auth/login', 'pass', 'API2'], ['POST', '/v2/auth/reset', 'fail', 'API4'], ['GET', '/internal/v1/users', 'fail', 'API2'], ['GET', '/v2/products', 'pass', '—'], ['POST', '/v2/ai/describe', 'warn', 'API4'], ['DELETE', '/v2/cart/{id}', 'pass', 'API5']].map(([m, path, result, owasp], i) => ({ id: `${c.id}-ep-${i}`, clientId: c.id, method: m!, path: path!, result: result as 'pass' | 'fail' | 'warn', owasp: owasp!, auth: path!.startsWith('/internal') ? 'None' : 'Bearer' })));
export const DOMAIN_CHECKS = CLIENTS.map((c) => ({ clientId: c.id, domain: DOMAIN[c.id]!, grade: (['C', 'B', 'B', 'D'] as const)[Number(c.id.slice(1)) - 1]!, checks: [
  ['Email', 'SPF', 'pass', 'v=spf1 include:_spf.example.com -all'], ['Email', 'DKIM', 'pass', 'selector1 2048-bit'], ['Email', 'DMARC', c.id === 'c3' ? 'pass' : 'fail', c.id === 'c3' ? 'p=reject' : 'p=none'], ['Email', 'MTA-STS', 'warn', 'Not published'], ['Email', 'BIMI', 'warn', 'Not published'],
  ['TLS', 'Protocols', 'pass', 'TLS 1.2, TLS 1.3'], ['TLS', 'Certificate', c.id === 'c4' ? 'warn' : 'pass', c.id === 'c4' ? 'Expires in 12 days' : 'Valid 61 days'], ['TLS', 'HSTS', 'pass', 'max-age=31536000'],
  ['DNS', 'DNSSEC', 'warn', 'Not signed'], ['DNS', 'CAA', 'pass', 'issue "letsencrypt.org"'], ['DNS', 'Dangling records', c.id === 'c1' || c.id === 'c4' ? 'fail' : 'pass', c.id === 'c1' || c.id === 'c4' ? 'promo CNAME unclaimed' : 'None'],
  ['Headers', 'Content-Security-Policy', 'fail', 'Missing'], ['Headers', 'X-Frame-Options', 'pass', 'DENY'], ['Exposure', '.git / .env', c.id === 'c1' ? 'fail' : 'pass', c.id === 'c1' ? '.env exposed on shop' : 'Not exposed'],
] as [string, string, 'pass' | 'fail' | 'warn', string][] }));
export const SCORE_TREND: Record<string, number[]> = Object.fromEntries(CLIENTS.map((c, i) => [c.id, Array.from({ length: 12 }, (_, w) => Math.round([58, 52, 61, 44][i]! + w * [1.3, 1.1, 1.5, 1.9][i]! + Math.sin(w) * 2))]));

/** Hash that starts every audit chain. */
export const GENESIS = '0'.repeat(64);

/** Audit chains, one per client: each entry's hash covers the previous one, so any edit breaks the chain. */
export function buildAudit(): AuditEvent[] {
  const events: AuditEvent[] = [];
  const acts: [string, string, string][] = [['Asha Mehta', 'client.created', 'Initech SaaS'], ['Priya Shah', 'scope.signed', 'SC-12'], ['Rahul Verma', 'scan.started', 'J-901'], ['Meera Iyer', 'scan.approved', 'J-902'], ['Rahul Verma', 'finding.published', 'F-1001'], ['Priya Shah', 'finding.commented', 'F-1001'], ['Priya Shah', 'retest.requested', 'F-1006'], ['Meera Iyer', 'report.published', 'R-31'], ['Asha Mehta', 'killswitch.tested', 'global'], ['Rahul Verma', 'ai.summary.verified', 'F-1003'], ['Lena Fischer', 'user.invited', 'auditor'], ['Vikram Nair', 'risk.accepted', 'F-1040']];
  const last: Record<string, string> = {};
  acts.forEach(([actor, action, target], i) => {
    const at = daysAgo(12 - i);
    const clientId = CLIENTS[i % 4]!.id;
    const prev = last[clientId] ?? GENESIS;
    const hash = sha256(`${prev}|${at}|${actor}|${action}|${target}`);
    events.push({ id: i + 1, clientId, at, actor, action, target, prev, hash });
    last[clientId] = hash;
  });
  return events;
}
