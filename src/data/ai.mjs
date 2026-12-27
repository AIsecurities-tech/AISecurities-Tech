/**
 * AI Security Center content (UCMP §34, docs/Application_Overview.md §4.29).
 * Built today: a provider-neutral AI layer (app/ai/llm.py) for Claude (direct, Amazon Bedrock,
 * Google Vertex AI, Azure AI Foundry) and any OpenAI-compatible endpoint (OpenAI, Gemini, Ollama),
 * and AI finding summaries and fix drafts that stay held until an analyst verifies them
 * (app/ai/analyst.py). Everything else is planned (plan items I-40 to I-47).
 */
import { A, I, P } from './site.mjs';

export const AI_PROVIDERS = [
  ['OpenAI', 'GPT models through an OpenAI-compatible connection', I],
  ['Google Gemini', 'Through an OpenAI-compatible connection', I],
  ['Anthropic Claude', 'Security reasoning and code analysis', I],
  ['AWS Bedrock', 'Managed foundation models in your AWS account', I],
  ['Google Vertex AI', 'Enterprise models on Google Cloud', I],
  ['Azure AI Foundry', 'Enterprise models on Microsoft Azure', I],
  ['Ollama and private models', 'Self-hosted models for sensitive clients', I],
  ['Mistral AI', 'Planned provider', P],
  ['Groq', 'Planned provider', P],
  ['Hugging Face', 'Planned provider', P],
];

/** Sections A–J. Each: id, title, icon, lead, features [title, line, status]. */
export const AI_SECTIONS = [
  { id: 'providers', letter: 'A', title: 'AI providers and API keys', icon: 'lock', side: 'platform',
    lead: 'Connect the AI providers you trust. Keys stay in a vault and never reach a web page or a log.',
    features: [
      ['Connection to Claude, Bedrock, Vertex AI, Azure AI Foundry and OpenAI-compatible endpoints', 'Chosen by the platform operator today.', I],
      ['Multiple providers and models', 'Several providers, keys and models, with a default model for each task.', P],
      ['Secure key storage', 'Encrypted in a vault, restricted by role, rotated with reminders.', P],
      ['Health checks and fallback', 'Connection tests, provider health and automatic failover.', P],
      ['Usage, cost and budgets', 'Tokens, requests and cost per client and user, with spending limits.', P],
      ['Rate limits', 'Request limits per provider, client and user.', P],
    ] },
  { id: 'assistant', letter: 'B', title: 'AI security assistant', icon: 'sparkle', side: 'platform',
    lead: 'Ask questions about your security in plain language and get answers that cite their sources.',
    features: [
      ['Finding summaries and fix drafts', 'Written by AI and held until an analyst verifies them.', A],
      ['Plain-language questions', '“Which issues should we fix first?” on any screen.', P],
      ['Vulnerability and CVE explanations', 'What a weakness is and why it matters to your business.', P],
      ['Report summaries', 'Long reports turned into a one-page summary.', P],
      ['Cloud configuration analysis', 'Why a setting is risky and how to fix it.', P],
      ['Root-cause suggestions', 'Why the same issue keeps appearing.', P],
      ['Incident summaries', 'What happened, in order, in plain words.', P],
      ['Compliance and documentation help', 'Answers from your own approved documents.', P],
    ] },
  { id: 'llm', letter: 'C', title: 'AI application and LLM security', icon: 'target', side: 'yours',
    lead: 'Your chatbots and AI features tested for the weaknesses that are new with AI, mapped to the OWASP Top 10 for LLM Applications.',
    features: [
      ['Prompt injection', 'Whether a user can make your AI ignore its rules.', P],
      ['Indirect prompt injection', 'Hidden instructions inside documents or web pages the AI reads.', P],
      ['Sensitive information disclosure', 'Whether the AI reveals data it should not.', P],
      ['System prompt leakage', 'Whether your hidden instructions can be extracted.', P],
      ['Insecure output handling', 'AI output that reaches your systems without checks.', P],
      ['Broken authorisation in AI workflows', 'Whether the AI lets users reach data they should not see.', P],
      ['Excessive agent permissions and unsafe tools', 'AI that can do more than it should.', P],
      ['RAG and vector database security', 'Whether one user or client can retrieve another’s documents.', P],
      ['Model configuration and data leakage', 'Settings and outputs that leak data.', P],
    ] },
  { id: 'ai-api', letter: 'D', title: 'AI API security', icon: 'plug', side: 'yours',
    lead: 'If your applications call OpenAI, Gemini, Claude or other AI APIs, we check how safely they do it.',
    features: [
      ['AI endpoint discovery', 'Every AI API your applications use.', P],
      ['Authentication and authorisation', 'Who can call your AI endpoints.', P],
      ['AI API key exposure', 'AI keys committed to code or left in configuration. Exposed keys are never used.', P],
      ['Token and cost abuse', 'Whether someone could run up your AI bill.', P],
      ['Rate-limit checks', 'Whether limits stop floods of requests.', P],
      ['Prompt and response data exposure', 'Personal data in prompts, responses and logs.', P],
      ['AI API configuration review', 'Gateway, logging and error settings.', P],
    ] },
  { id: 'models', letter: 'E', title: 'AI model security', icon: 'chip', side: 'yours',
    lead: 'For teams that train, fine-tune or host models: where they come from, who can reach them and how they could be attacked.',
    features: [
      ['Model inventory and provenance', 'Every model, its source, version and licence.', P],
      ['Artifact integrity', 'Hashes and signatures, and unsafe file formats flagged.', P],
      ['Dependency and registry access', 'Libraries and model registry permissions.', P],
      ['Deployment security', 'Endpoint authentication and environment.', P],
      ['Poisoning risk', 'Model and training-data poisoning risk assessment.', P],
      ['Extraction and inversion risk', 'Whether a model or its training data could be stolen.', P],
      ['Adversarial robustness', 'How the model behaves with crafted inputs.', P],
    ] },
  { id: 'agents', letter: 'F', title: 'AI agent security', icon: 'users', side: 'yours',
    lead: 'AI agents can use tools, data and systems. We review what each agent can do and whether a person stays in control.',
    features: [
      ['Agent inventory', 'Every agent, its owner, purpose and model.', P],
      ['Tool and plugin permissions', 'What each agent can call.', P],
      ['Agent identity and credentials', 'Which accounts and keys agents use.', P],
      ['Excessive permissions and unauthorised actions', 'Agents able to do more than intended.', P],
      ['Sensitive data access', 'Files and records agents can read.', P],
      ['Human approval controls', 'Actions that need a person to approve.', P],
      ['Memory and agent-to-agent communication', 'What agents remember and share.', P],
      ['Execution logs, emergency stop and audit', 'Every action recorded, with a kill switch.', P],
    ] },
  { id: 'data', letter: 'G', title: 'AI data security and privacy', icon: 'database', side: 'yours',
    lead: 'Where your data goes when AI is involved, and whether it stays where it should.',
    features: [
      ['Sensitive data and PII detection', 'Personal data and secrets in prompts, logs and documents.', P],
      ['Prompt data protection', 'Sensitive data kept out of AI requests.', P],
      ['Provider data-flow visibility', 'Which data is sent to which AI provider.', P],
      ['RAG document and embedding security', 'Who can retrieve which documents.', P],
      ['Vector database access controls', 'Isolation between users and clients.', P],
      ['Retention and deletion', 'AI conversations kept no longer than approved.', P],
      ['Cross-tenant leakage prevention', 'One client’s data never reaches another.', P],
    ] },
  { id: 'red-team', letter: 'H', title: 'AI red teaming', icon: 'alert', side: 'yours',
    lead: 'Controlled attacks on your AI systems to prove your safeguards work, only with documented authorisation.',
    features: [
      ['LLM and prompt injection testing', 'Direct and indirect attacks against your AI.', P],
      ['AI output safety testing', 'Harmful, wrong or leaking answers.', P],
      ['RAG security validation', 'Retrieval boundaries tested in practice.', P],
      ['Agent permission testing', 'Whether agents can be tricked into acting.', P],
      ['Regression testing', 'Safeguards re-tested on every release.', P],
      ['AI security assessment report', 'Findings, evidence and fixes, mapped to OWASP and MITRE ATLAS.', P],
    ] },
  { id: 'remediation', letter: 'I', title: 'AI-powered remediation', icon: 'refresh', side: 'platform',
    lead: 'AI helps your team fix issues faster. It suggests; a person approves. It never changes production by itself.',
    features: [
      ['Fix drafts for findings', 'Suggested fix steps, verified by an analyst.', A],
      ['Plain explanations', 'What the issue is and why it matters.', P],
      ['Secure configuration suggestions', 'Nginx, Apache and server hardening.', P],
      ['Terraform and Kubernetes fixes', 'Corrected infrastructure code with a before-and-after view.', P],
      ['Application code fixes', 'Secure code suggestions for your developers.', P],
      ['Remediation tickets', 'Draft tickets for your team to approve.', P],
      ['Approved retesting', 'Fixes confirmed by a retest.', A],
    ] },
  { id: 'governance', letter: 'J', title: 'AI governance', icon: 'layers', side: 'yours',
    lead: 'Know every AI system you run, its risks and who approved it, mapped to the AI frameworks regulators point to.',
    features: [
      ['AI system inventory', 'Every AI system, owner and purpose.', P],
      ['AI risk register', 'Risks, owners and treatment.', P],
      ['Model governance and policies', 'Approval, change management and usage policies.', P],
      ['NIST AI RMF mapping', 'Govern, Map, Measure and Manage.', P],
      ['ISO/IEC 42001 mapping', 'The AI management system standard.', P],
      ['OWASP LLM security mapping', 'Findings mapped to the OWASP Top 10 for LLM Applications.', P],
      ['AI vendor risk', 'Assessments of the AI providers you use.', P],
      ['Governance reporting', 'Reports for leadership and auditors.', P],
    ] },
];

export const AI_GUARDRAILS = [
  ['lock', 'Keys stay secret', 'API keys are encrypted and never appear in web pages, logs or anything a client can see.'],
  ['building', 'Tenant-aware by design', 'AI sees only the data your role and workspace allow. One client’s data never reaches another.'],
  ['shield', 'Your data, your choice', 'Choose per client: external AI providers allowed, private or self-hosted models only, or AI off.'],
  ['users', 'People approve', 'Severity changes, client reports, tickets and fixes need a person. AI never changes production by itself.'],
  ['doc', 'Everything recorded', 'Every AI request and action has an audit record.'],
  ['alert', 'Tested only with permission', 'AI red teaming runs only on systems you authorise. Exposed credentials are never used.'],
];

export const AI_FRAMEWORKS = ['NIST AI RMF', 'ISO/IEC 42001', 'OWASP Top 10 for LLM Applications', 'OWASP Top 10 for Agentic Applications', 'OWASP AI Exchange', 'MITRE ATLAS'];

export const AI_CHAT = [
  { q: 'Why is this storage bucket public?', a: ['The bucket policy lets anyone list its files, and the account-wide public-access block is off.', 'Turn on the public-access block, remove the public rule, and serve public files through a CDN.'], cite: 'Sources: finding F-2210 · CIS AWS 2.1.4', note: 'Suggested fix · waiting for an engineer to approve' },
  { q: 'Which issues should we fix first?', a: ['Start with three of your 45 open issues. Together they make up most of your risk.', '1. SQL injection in the shop search. 2. Orders readable across customers. 3. Public storage bucket.'], cite: 'Sources: F-1042, F-1077, F-2210', note: 'Advisory · ranked by real-world exploitation' },
];

/** Supporting pages: AI governance and AI red teaming. */
export const AI_PAGES = {
  governance: {
    slug: 'ai-security/governance', title: 'AI Governance', icon: 'layers',
    headline: 'Use AI with confidence and control',
    lead: 'An inventory of your AI systems, a register of their risks, and approvals and evidence mapped to NIST AI RMF and ISO/IEC 42001.',
    problems: ['Teams adopt AI tools faster than anyone can review them.', 'Regulators and customers ask how you govern AI.', 'Nobody owns the risks that AI systems bring.'],
    sections: ['governance', 'data'],
    benefits: ['Know every AI system you run', 'Clear owners and approvals', 'Evidence ready for audits'],
  },
  redTeaming: {
    slug: 'ai-security/red-teaming', title: 'AI Red Teaming', icon: 'alert',
    headline: 'Prove your AI safeguards actually work',
    lead: 'Controlled, authorised attacks on your chatbots, LLM features and agents, with findings mapped to OWASP and MITRE ATLAS.',
    problems: ['AI guardrails look strong until someone tries to break them.', 'New prompts and documents can change how your AI behaves.', 'Agents with tools can be tricked into acting.'],
    sections: ['red-team', 'llm', 'agents'],
    benefits: ['Confidence before you launch AI features', 'Regression tests on every release', 'Evidence for customers and regulators'],
  },
};
