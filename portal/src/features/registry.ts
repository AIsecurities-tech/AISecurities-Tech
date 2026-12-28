/**
 * Every module of the portal (docs/unified_cybersecurity_management_platform.md §5 and §34.20),
 * grouped for the sidebar. A feature starts as a template page ("In development") and becomes live
 * by setting `ready: true` and adding its screen in src/features/screens.tsx.
 *
 * `audience` decides who sees it: 'all' = staff and clients, 'staff' = our team only,
 * 'admin' = platform administrators only.
 */
import type { LucideIcon } from 'lucide-react';
import {
  AppWindow, BadgeCheck, Bot, Boxes, Brain, Building2, CalendarClock, ClipboardCheck, Cloud, Code2, Coins, Container, Database,
  FileArchive, FileText, FolderKanban, GitBranch, Globe, Inbox, KeyRound, LayoutDashboard, Library, Lock, Network, Plug, Puzzle,
  Radar, ReceiptText, Route, ScrollText, Server, Settings, ShieldAlert, ShieldCheck, Siren, Sparkles, Swords, Target, Users, Workflow, Wrench, Bug,
} from 'lucide-react';
import type { Role } from '../auth/types';

export type Audience = 'all' | 'staff' | 'admin';
export interface Feature {
  id: string;
  label: string;
  icon: LucideIcon;
  group: string;
  audience: Audience;
  summary: string;
  highlights: string[];
  /** True once the real screen is built. */
  ready?: boolean;
}
export interface FeatureGroup { id: string; label: string; collapsible?: boolean }

export const GROUPS: FeatureGroup[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'clients', label: 'Clients and projects' },
  { id: 'assets', label: 'Assets and exposure' },
  { id: 'testing', label: 'Security testing' },
  { id: 'cloud', label: 'Cloud, code and identity' },
  { id: 'vuln', label: 'Vulnerabilities and response' },
  { id: 'compliance', label: 'Compliance and reports' },
  { id: 'ai', label: 'AI Security Center', collapsible: true },
  { id: 'automation', label: 'Automation' },
  { id: 'admin', label: 'Administration' },
];

const f = (id: string, label: string, icon: LucideIcon, group: string, audience: Audience, summary: string, highlights: string[], ready = true): Feature =>
  ({ id, label, icon, group, audience, summary, highlights, ready });

export const FEATURES: Feature[] = [
  f('dashboard', 'Dashboard', LayoutDashboard, 'overview', 'all', 'Your security score, top risks and progress at a glance.', ['Security score and 30-day trend', 'Critical and high issues', 'Fixed within deadline', 'Upcoming tests and certificates'], true),
  f('requests', 'Requests', Inbox, 'overview', 'all', 'Ask for a new assessment or a retest, and follow it to completion.', ['Request an assessment for chosen assets', 'Request a retest of a finding', 'Status from requested to completed', 'Support tickets']),

  f('clients', 'Client management', Building2, 'clients', 'staff', 'Isolated client workspaces, contacts, data region and assigned analysts.', ['Create, suspend and assign clients', 'Data region per client', 'Subsidiaries and business units', 'Onboarding and offboarding']),
  f('projects', 'Projects and engagements', FolderKanban, 'clients', 'all', 'Plan and follow every assessment from scope to sign-off.', ['Projects and environments', 'Engagement timeline and team', 'Rules of engagement and SOW', 'Client sign-off']),

  f('assets', 'Asset inventory', Boxes, 'assets', 'all', 'Every domain, URL, IP range, API and cloud account you own, in one list.', ['Ownership proof by DNS or file', 'Criticality and environment', 'Bulk import', 'Change history']),
  f('attack-surface', 'Attack surface', Radar, 'assets', 'all', 'What you expose to the internet, discovered and watched for changes.', ['Subdomains from certificate logs and DNS', 'Open services and technologies', 'Shadow IT and staging sites', 'Change alerts']),
  f('domains', 'Domain and URL security', Globe, 'assets', 'all', 'DNS, email spoofing protection, TLS, headers and exposed files.', ['SPF, DKIM, DMARC, BIMI, MTA-STS', 'Certificates and TLS settings', 'Dangling DNS and takeover risks', 'Exposed .env, .git and backups']),
  f('exposure', 'Exposure and attack paths', Route, 'assets', 'all', 'How an attacker could move from the internet to your data.', ['Asset relationship graph', 'Attack paths and choke points', 'Privilege escalation in the cloud', 'Path broken when a fix lands']),

  f('vapt', 'VAPT management', Target, 'testing', 'all', 'Vulnerability assessment and penetration testing, end to end.', ['Scope, window and safety gate', 'Live progress', 'Manual and automated findings', 'Retest and closure report']),
  f('web-apps', 'Web application security', AppWindow, 'testing', 'all', 'Websites and web apps tested against the OWASP Top 10.', ['Safe proof of every weakness', 'Logged-in testing', 'OAuth, OIDC and SAML review', 'Fix steps for developers']),
  f('apis', 'API security', Plug, 'testing', 'all', 'API inventory and testing against the OWASP API Security Top 10.', ['Import OpenAPI, Swagger, Postman', 'Object-level access checks', 'Rate limits and data exposure', 'GraphQL testing']),
  f('network', 'Network security', Network, 'testing', 'all', 'Open ports, services and remote access, checked safely.', ['Exposed services and versions', 'Known CVEs', 'SSH and RDP exposure', 'Firewall review']),
  f('servers', 'Server security', Server, 'testing', 'all', 'Linux and Windows servers checked against hardening baselines.', ['CIS benchmark checks', 'Patch status', 'Local accounts and privileges', 'Endpoint protection coverage']),

  f('cloud', 'Cloud security', Cloud, 'cloud', 'all', 'Read-only posture checks across AWS, Azure, Google Cloud, Oracle and Alibaba.', ['Guided read-only connection', 'CIS benchmark checks', 'Public storage and open rules', 'One view across clouds']),
  f('containers', 'Kubernetes and containers', Container, 'cloud', 'all', 'Clusters, images and manifests checked for risk.', ['Cluster and RBAC review', 'Image vulnerabilities', 'Pod security and network policies', 'Secrets in manifests']),
  f('devsecops', 'Application and DevSecOps', GitBranch, 'cloud', 'all', 'Code, dependency, secret and pipeline results in one place.', ['SARIF, Gitleaks and Trivy imports', 'Results from your CI pipeline', 'Infrastructure-as-code checks', 'Release security gates']),
  f('identity', 'Identity and access', KeyRound, 'cloud', 'all', 'Risky accounts, missing MFA and forgotten access keys.', ['Admin MFA checks', 'Unused access keys', 'Overly broad rights', 'Access reviews']),
  f('saas', 'SaaS security', Puzzle, 'cloud', 'all', 'Settings and integrations of the SaaS tools your business runs on.', ['Microsoft 365 and Google Workspace', 'Salesforce, Slack and GitHub', 'Risky sharing and OAuth apps', 'Third-party risk']),

  f('findings', 'Vulnerability management', Bug, 'vuln', 'all', 'Every finding in one list, explained and ranked by real-world risk.', ['CVSS, EPSS and CISA KEV', 'Analyst-reviewed findings', 'Comments and risk acceptance', 'One-click retest']),
  f('remediation', 'Remediation', Wrench, 'vuln', 'all', 'Owners, deadlines and proof that each fix worked.', ['Deadlines by severity', 'Reminders and escalation', 'Fix evidence', 'Jira and ServiceNow tickets']),
  f('threat-intel', 'Threat intelligence', ShieldAlert, 'vuln', 'staff', 'New exploited vulnerabilities matched to your assets.', ['CISA KEV and NVD feeds', 'Zero-day war room', 'Leaked credential alerts', 'IOC management']),
  f('soc', 'SOC and incidents', Siren, 'vuln', 'staff', 'Alerts, investigations and incident response in one place.', ['SIEM integrations', 'Cases with timelines', 'MITRE ATT&CK mapping', 'Incident reports']),

  f('compliance', 'Compliance and governance', ClipboardCheck, 'compliance', 'all', 'Results mapped to the frameworks you answer to.', ['ISO 27001, SOC 2, PCI DSS, DPDP', 'Open issues per control', 'Risk register and exceptions', 'Audit preparation']),
  f('evidence', 'Evidence repository', FileArchive, 'compliance', 'all', 'Documents, screenshots and test evidence with integrity checks.', ['SHA-256 for every file', 'Versions and expiry', 'Evidence packs for auditors', 'Chain of custody']),
  f('reports', 'Reports and certificates', FileText, 'compliance', 'all', 'Executive, technical, retest and compliance reports.', ['PDF and Word', 'Retest and closure reports', 'Certificate with QR verification', 'Scheduled reports']),

  f('ai-dashboard', 'AI Security dashboard', Sparkles, 'ai', 'all', 'Your AI systems, AI findings and AI usage at a glance.', ['AI apps, APIs, models and agents', 'Findings by AI risk category', 'Provider health and cost', 'AI risk trends']),
  f('ai-providers', 'AI providers and API keys', Lock, 'ai', 'admin', 'Connect AI providers, manage keys and route each task to the right model.', ['OpenAI, Gemini, Claude, Bedrock, Vertex AI, Azure AI Foundry', 'Keys in a vault, rotation reminders', 'Health checks and failover', 'Budgets per client and user']),
  f('ai-assistant', 'AI security assistant', Bot, 'ai', 'all', 'Ask about the client, asset or finding on screen, in plain language.', ['Answers with cited sources', 'Sees only what your role allows', 'Report and ticket drafts', 'Approved by a person']),
  f('ai-vuln', 'AI vulnerability analysis', Brain, 'ai', 'staff', 'Root cause, impact and priority suggestions for every finding.', ['False-positive help', 'Duplicate and correlation suggestions', 'Business-risk assessment', 'Evidence quality review']),
  f('ai-domains', 'AI domain and URL analysis', Globe, 'ai', 'staff', 'A written security assessment for each domain.', ['TLS, DNS and header explanations', 'Source maps and JavaScript endpoints', 'Lookalike domains', 'Change history']),
  f('ai-cloud', 'AI cloud security', Cloud, 'ai', 'staff', 'Cloud findings explained per provider, with secure configuration suggestions.', ['IAM and RBAC analysis', 'Native findings explained', 'Attack-path explanations', 'Terraform suggestions']),
  f('ai-api', 'AI API security', Plug, 'ai', 'all', 'How safely your applications call AI APIs.', ['AI endpoint inventory', 'AI key exposure', 'Token and cost abuse', 'Prompt and response data exposure']),
  f('llm', 'LLM and model security', Database, 'ai', 'all', 'Chatbots, LLM features and models tested for AI-specific risks.', ['Prompt injection, direct and indirect', 'System prompt leakage', 'RAG and vector database isolation', 'Model provenance and integrity']),
  f('ai-agents', 'AI agent security', Users, 'ai', 'all', 'What your AI agents can do, and whether a person stays in control.', ['Tools and permissions', 'Human approval controls', 'Memory and data boundaries', 'Emergency stop']),
  f('ai-data', 'AI data security', Lock, 'ai', 'all', 'Where your data goes when AI is involved.', ['PII and secrets in prompts and logs', 'Provider data flows', 'Retention and deletion', 'Cross-tenant leakage checks']),
  f('ai-red-team', 'AI red teaming', Swords, 'ai', 'staff', 'Controlled, authorised attacks to prove AI safeguards work.', ['Guardrail testing', 'Abuse cases', 'Regression suites', 'Mapped to OWASP and MITRE ATLAS']),
  f('ai-code', 'AI code and IaC review', Code2, 'ai', 'staff', 'Code and infrastructure files reviewed alongside your scanners.', ['Terraform, Kubernetes, Dockerfiles', 'Nginx and Apache configuration', 'Python, Java, Node.js, Go, .NET', 'Hardcoded secrets']),
  f('ai-remediation', 'AI remediation assistant', Wrench, 'ai', 'all', 'Fix steps, secure configurations and rollback plans, approved by a person.', ['Before-and-after view', 'Rollback and validation steps', 'Draft tickets', 'Never applied automatically']),
  f('ai-governance', 'AI compliance and governance', BadgeCheck, 'ai', 'all', 'AI inventory, risk register and approvals.', ['NIST AI RMF', 'ISO/IEC 42001', 'OWASP LLM Top 10', 'AI scorecard']),
  f('ai-knowledge', 'AI security knowledge base', Library, 'ai', 'staff', 'Search methodologies, playbooks and past findings in plain language.', ['CVE, CWE and OWASP knowledge', 'Internal SOPs and playbooks', 'Tenant-aware search', 'Cited answers']),
  f('ai-automation', 'AI workflow automation', Workflow, 'ai', 'staff', 'Summaries, drafts and suggestions, each with an approval.', ['Scan summaries', 'Draft findings and tickets', 'Weekly report drafts', 'Audit record for every action']),
  f('ai-usage', 'AI usage and cost', Coins, 'ai', 'admin', 'AI requests, tokens and cost per provider, client and user.', ['Spend against budget', 'Latency and errors', 'Model comparison', 'Cost per analysis']),

  f('scheduler', 'Scan scheduler', CalendarClock, 'automation', 'staff', 'Recurring scans inside signed windows, with approvals.', ['Daily, weekly or monthly', 'Maintenance windows', 'Approval gates', 'Emergency stop']),
  f('integrations', 'Integrations', Plug, 'automation', 'all', 'Connect tickets, chat, SIEM and scanners.', ['Jira and ServiceNow', 'Slack and Microsoft Teams', 'Webhooks', 'Scanner imports']),

  f('billing', 'Service catalogue and billing', ReceiptText, 'admin', 'admin', 'Packages, quotes, subscriptions and invoices.', ['Service catalogue', 'Quotes and contracts', 'Scan credits', 'Invoices']),
  f('users', 'Users and roles', Users, 'admin', 'all', 'Invite people and choose what each person can do.', ['Six roles', 'Invitations', 'Single sign-on and SCIM', 'Access reviews']),
  f('audit', 'Audit log', ScrollText, 'admin', 'staff', 'A tamper-evident record of who did what, and when.', ['Every sign-in, scan and approval', 'Hash-chained entries', 'Filters and export', 'Retention']),
  f('platform', 'Platform settings', Settings, 'admin', 'admin', 'Scanner settings, kill switch and platform configuration.', ['Kill switch', 'Scanner profiles', 'Data regions', 'Security settings']),
];

const STAFF: Role[] = ['super_admin', 'security_lead', 'security_analyst', 'auditor'];

/** Which features a role sees. Clients never see staff or admin modules. */
export function canSee(feature: Feature, role: Role): boolean {
  if (feature.audience === 'all') return true;
  if (feature.audience === 'staff') return STAFF.includes(role);
  return role === 'super_admin';
}

export const visibleFeatures = (role: Role) => FEATURES.filter((x) => canSee(x, role));
export const featureById = (id: string) => FEATURES.find((x) => x.id === id);

/** Sidebar groups for a role, in order, without empty groups; optional text filter. */
export function menuFor(role: Role, query = '') {
  const q = query.trim().toLowerCase();
  return GROUPS.map((g) => ({
    ...g,
    items: visibleFeatures(role).filter((x) => x.group === g.id && (!q || x.label.toLowerCase().includes(q) || x.summary.toLowerCase().includes(q))),
  })).filter((g) => g.items.length > 0);
}

export const ShieldMark = ShieldCheck;
