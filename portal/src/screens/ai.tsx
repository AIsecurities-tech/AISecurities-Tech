import { Bot, CheckCircle2, Play, Send, Sparkles, XCircle } from 'lucide-react';
import { useState } from 'react';
import { AI_BUDGETS, AI_FINDINGS, AI_PROVIDERS, AI_ROUTES, AI_SYSTEMS, AI_USAGE_DAILY, CLIENTS, CONTROLS, DOMAIN_CHECKS, KB_DOCS } from '../data/seed';
import { assetName, clientName, OPEN_STATUSES, useStore } from '../data/store';
import type { AiFinding, AiSystem, Finding } from '../data/types';
import { Bars, Chip, DataTable, Donut, fmtDateTime, human, KV, LineChart, money, PageHeader, Panel, Risk, Score, Sev, SEV_COLORS, Stat, Stats, Status, Toggle, useToast, type Column } from '../ui/ui';
import { FindingDrawer, SEV_ORDER, useFindings } from './findings';

const CATS: AiFinding['category'][] = ['LLM security', 'AI API security', 'Model security', 'AI agent security', 'Data security', 'RAG security', 'Infrastructure', 'Governance'];
const CAT_COLORS = ['#1f5eff', '#0891b2', '#6d4aff', '#e8730c', '#d1243f', '#d4a017', '#3b82f6', '#8b95a7'];
const aiFindingCols = (showClient: boolean): Column<AiFinding>[] => [
  { key: 's', header: 'Severity', render: (f) => <Sev s={f.severity} />, sort: (f) => SEV_ORDER[f.severity] },
  { key: 't', header: 'Finding', render: (f) => <div className="cell-main"><b>{f.title}</b><small>{f.id} · {AI_SYSTEMS.find((s) => s.id === f.systemId)?.name}</small></div> },
  { key: 'c', header: 'Category', render: (f) => f.category }, { key: 'o', header: 'Mapping', render: (f) => <code>{f.owasp}</code> },
  ...(showClient ? [{ key: 'cl', header: 'Client', render: (f: AiFinding) => clientName(f.clientId) }] : []),
  { key: 'st', header: 'Status', render: (f) => <Status s={f.status === 'open' ? 'open' : f.status === 'fixed' ? 'fixed' : 'in_remediation'} /> },
];
const systemCols = (showClient: boolean): Column<AiSystem>[] => [
  { key: 'n', header: 'AI system', render: (s) => <div className="cell-main"><b>{s.name}</b><small>{human(s.kind)} · {s.detail}</small></div> },
  { key: 'p', header: 'Provider', render: (s) => s.provider }, { key: 'e', header: 'Environment', render: (s) => human(s.environment) },
  ...(showClient ? [{ key: 'c', header: 'Client', render: (s: AiSystem) => clientName(s.clientId) }] : []),
  { key: 'r', header: 'Risk', render: (s) => <Score v={100 - s.risk} />, sort: (s) => s.risk }, { key: 'f', header: 'Findings', render: (s) => s.findings },
];

export function AiDashboardScreen() {
  const st = useStore();
  const sys = st.inScope(AI_SYSTEMS), af = st.inScope(AI_FINDINGS);
  const open = af.filter((f) => f.status !== 'fixed');
  return <div className="page">
    <PageHeader title="AI Security Center" subtitle="Your AI systems, AI-specific findings and the AI usage behind the portal." eyebrow="AI security" />
    <Stats><Stat label="AI systems" value={sys.length} hint="apps, APIs, models, agents" /><Stat label="Open AI findings" value={open.length} tone="bad" /><Stat label="Providers connected" value={AI_PROVIDERS.filter((p) => p.status !== 'not_connected').length} hint={`of ${AI_PROVIDERS.length}`} /><Stat label="AI cost, 30 days" value={money(AI_PROVIDERS.reduce((n, p) => n + p.cost30d, 0), 'USD')} /></Stats>
    <div className="grid-2-1">
      <Panel title="AI requests, last 30 days"><LineChart series={[{ name: 'Requests', values: AI_USAGE_DAILY.map((d) => d.requests) }]} labels={AI_USAGE_DAILY.map((d) => `D${d.day + 1}`)} /></Panel>
      <Panel title="Open findings by AI risk category"><Donut label="AI findings" parts={CATS.map((c, i) => ({ name: c, value: open.filter((f) => f.category === c).length, color: CAT_COLORS[i]! })).filter((p) => p.value)} /></Panel>
    </div>
    <Panel title="AI systems"><DataTable rows={sys} columns={systemCols(st.scope === 'all')} /></Panel>
    <Panel title="AI findings"><DataTable rows={af} columns={aiFindingCols(st.scope === 'all')} initialSort={{ key: 's', dir: -1 }} /></Panel>
  </div>;
}

export function AiProvidersScreen() {
  const st = useStore();
  const toast = useToast();
  return <div className="page">
    <PageHeader title="AI providers and API keys" subtitle="Connect providers, route each task to the right model and control spending. Keys are stored in the vault and never shown in full." />
    <div className="prov-grid">{AI_PROVIDERS.map((p) => { const role = st.aiProviderRoles[p.id] ?? p.role; return (
      <article key={p.id} className="prov-card"><header><b>{p.name}</b><Status s={p.status} /></header>
        <KV rows={[['Key', <code>{p.keyHint}</code>], ['Models', p.models.join(', ') || '—'], ['Latency', p.latencyMs ? `${p.latencyMs} ms` : '—'], ['Requests (30 days)', p.requests30d.toLocaleString('en-IN')], ['Cost (30 days)', money(p.cost30d, 'USD')]]} />
        <footer><select value={role} aria-label={`${p.name} role`} onChange={(e) => { st.setAiProviderRole(p.id, e.target.value); toast(`${p.name}: ${e.target.value}`); }}>{['primary', 'fallback', 'private', 'off'].map((r) => <option key={r} value={r}>{human(r)}</option>)}</select>
          <button type="button" className="btn btn-sm btn-secondary" disabled={p.status === 'not_connected'} onClick={() => toast(p.status === 'degraded' ? `${p.name}: slow (${p.latencyMs} ms). Fallback active.` : `${p.name}: connection OK, ${p.latencyMs} ms`, p.status === 'degraded' ? 'err' : 'ok')}>Test</button>
          {p.status === 'not_connected' && <button type="button" className="btn btn-sm btn-primary" onClick={() => toast('Paste the key in the secure form. It is stored in the vault, encrypted, and never shown again.')}>Add key</button>}</footer>
      </article>); })}</div>
    <div className="grid-2">
      <Panel title="Routing by task"><DataTable rows={AI_ROUTES.map(([t, m], i) => ({ id: i, t: t!, m: m! }))} columns={[{ key: 't', header: 'Task', render: (r) => r.t }, { key: 'm', header: 'Model', render: (r) => r.m }]} /></Panel>
      <Panel title="Budgets and data policy per client"><DataTable rows={AI_BUDGETS.map((b) => ({ ...b, id: b.clientId }))} columns={[
        { key: 'c', header: 'Client', render: (b) => clientName(b.clientId) }, { key: 'u', header: 'Spent this month', render: (b) => <span className="prog-cell"><span className={`bar ${b.spent / b.limit > 0.9 ? 'bad' : ''}`}><i style={{ width: `${Math.min(100, (b.spent / b.limit) * 100)}%` }} /></span>{money(b.spent, 'USD')} / {money(b.limit, 'USD')}</span> },
        { key: 'p', header: 'Data policy', render: (b) => <Chip tone={b.policy === 'Private models only' ? 'info' : 'muted'}>{b.policy}</Chip> },
      ]} /></Panel>
    </div>
  </div>;
}

/* ---------- Assistant: answers only from data the person may see, with citations ---------- */
type Msg = { who: 'me' | 'ai'; text: string; cites?: string[] };
function answer(q: string, findings: Finding[], assets: { id: string; target: string }[]): Msg {
  const s = q.toLowerCase();
  const open = findings.filter((f) => OPEN_STATUSES.includes(f.status)).sort((a, b) => b.risk - a.risk);
  const name = (f: Finding) => assets.find((a) => a.id === f.assetId)?.target ?? f.assetId;
  if (/first|priorit|top|fix/.test(s)) { const t = open.slice(0, 3); return { who: 'ai', text: t.length ? `Start with these ${t.length}. Together they carry most of your risk:\n${t.map((f, i) => `${i + 1}. ${f.plainTitle} on ${name(f)} (risk ${f.risk}). ${f.fix}`).join('\n')}` : 'You have no open findings. Nice work.', cites: t.map((f) => f.id) }; }
  if (/bucket|s3|storage|public/.test(s)) { const f = open.find((x) => /bucket|blob|storage/i.test(x.title)); return f ? { who: 'ai', text: `${f.plainTitle}. ${f.what} ${f.fix}`, cites: [f.id] } : { who: 'ai', text: 'I found no open public-storage findings in the data you can see.' }; }
  if (/cloud|aws|azure|gcp|oracle|alibaba/.test(s)) { const c = open.filter((f) => f.module === 'cloud'); return { who: 'ai', text: `${c.length} open cloud findings. The most serious: ${c.slice(0, 3).map((f) => `${f.plainTitle} (${f.provider?.toUpperCase()}, ${f.cis})`).join('; ') || 'none'}.`, cites: c.slice(0, 3).map((f) => f.id) }; }
  if (/cve|exploit|kev/.test(s)) { const k = open.filter((f) => f.kev || f.cve); return { who: 'ai', text: k.length ? `${k.length} open findings involve known vulnerabilities. ${k.slice(0, 3).map((f) => `${f.cve ?? f.title}: ${f.kev ? 'actively exploited (CISA KEV)' : `EPSS ${Math.round(f.epss * 100)}%`}`).join('; ')}.` : 'No open findings with a known CVE.', cites: k.slice(0, 3).map((f) => f.id) }; }
  if (/ai|prompt|chatbot|llm|agent/.test(s)) { const a = open.filter((f) => f.module === 'ai'); return { who: 'ai', text: a.length ? `Your AI systems have ${a.length} open findings: ${a.map((f) => f.plainTitle).join('; ')}. Treat retrieved content as data, limit tool access and require approval for actions.` : 'No open AI findings in the data you can see.', cites: a.map((f) => f.id) }; }
  if (/summar|report|board|executive/.test(s)) { const crit = open.filter((f) => SEV_ORDER[f.severity] >= 3).length; return { who: 'ai', text: `Executive summary: ${open.length} open findings, ${crit} critical or high, ${findings.filter((f) => f.status === 'fixed').length} fixed and verified. The top risk is "${open[0]?.plainTitle ?? 'none'}". Generate a full report from Reports.`, cites: open.slice(0, 1).map((f) => f.id) }; }
  return { who: 'ai', text: 'I can help with: which issues to fix first, cloud risks, public storage, known exploited CVEs, AI system risks, or an executive summary. Try one of the suggestions below.' };
}
export function AiAssistantScreen() {
  const st = useStore();
  const findings = useFindings();
  const [msgs, setMsgs] = useState<Msg[]>([{ who: 'ai', text: `Hi ${st.actor.split(' ')[0]}. I answer only from data you are allowed to see (${st.scope === 'all' ? 'all clients' : clientName(st.scope)}). What would you like to know?` }]);
  const [q, setQ] = useState('');
  const ask = (text: string) => { if (!text.trim()) return; setMsgs((m) => [...m, { who: 'me', text }, answer(text, findings, st.assets)]); setQ(''); st.log('ai.assistant.asked', text.slice(0, 40), st.scope === 'all' ? 'platform' : st.scope); };
  const SUG = ['Which issues should we fix first?', 'Why is our storage bucket public?', 'Summarise our cloud risks', 'Which CVEs are actively exploited?', 'What are the risks in our AI systems?', 'Write an executive summary'];
  return <div className="page">
    <PageHeader title="AI security assistant" subtitle="Plain-language answers with cited sources. Drafts are advisory; a person approves every change." />
    <Panel className="chat-panel">
      <div className="chat-log" aria-live="polite">{msgs.map((m, i) => <div key={i} className={`bubble ${m.who}`}>{m.who === 'ai' && <Bot size={16} />}<div><p>{m.text}</p>{m.cites && m.cites.length > 0 && <small className="cites">Sources: {m.cites.join(', ')}</small>}{m.who === 'ai' && i > 0 && <small className="hint">AI-generated from your data. Verify before acting.</small>}</div></div>)}</div>
      <div className="sugs">{SUG.map((s) => <button key={s} type="button" className="chip-btn" onClick={() => ask(s)}>{s}</button>)}</div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); ask(q); }}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your security…" aria-label="Ask the assistant" maxLength={300} /><button className="btn btn-primary" type="submit"><Send size={16} />Ask</button></form>
      <p className="hint">Routed to: Claude Sonnet-class for answers, Ollama (private) for clients with a private-models-only policy.</p>
    </Panel>
  </div>;
}

export function AiVulnScreen() {
  const rows = useFindings().filter((f) => f.ai);
  const [open, setOpen] = useState<Finding | null>(null);
  return <div className="page">
    <PageHeader title="AI vulnerability analysis" subtitle="AI drafts root cause, impact and fix steps for each finding. Analysts verify every draft." />
    <Stats><Stat label="AI drafts" value={rows.length} /><Stat label="Verified" value={rows.filter((f) => f.ai!.verified).length} tone="good" /><Stat label="Waiting for review" value={rows.filter((f) => !f.ai!.verified).length} tone="warn" /><Stat label="Model" value="Sonnet-class" hint="routed by task" /></Stats>
    <Panel><DataTable rows={rows} onRow={setOpen} initialSort={{ key: 'r', dir: -1 }} search={(f) => f.title} columns={[
      { key: 's', header: 'Severity', render: (f) => <Sev s={f.severity} /> },
      { key: 't', header: 'Finding', render: (f) => <div className="cell-main"><b>{f.plainTitle}</b><small>{f.ai!.rootCause}</small></div> },
      { key: 'r', header: 'Risk', render: (f) => <Risk v={f.risk} />, sort: (f) => f.risk },
      { key: 'v', header: 'AI draft', render: (f) => (f.ai!.verified ? <Chip tone="good">Verified</Chip> : <Chip tone="warn">Needs review</Chip>) },
    ]} /></Panel>
    <FindingDrawer finding={open} onClose={() => setOpen(null)} />
  </div>;
}

export function AiDomainsScreen() {
  const st = useStore();
  return <div className="page">
    <PageHeader title="AI domain and URL analysis" subtitle="A written security assessment for every domain, generated from the checks and reviewed by an analyst." />
    {st.inScope(DOMAIN_CHECKS).map((d) => { const fails = d.checks.filter((c) => c[2] === 'fail'), warns = d.checks.filter((c) => c[2] === 'warn'); return (
      <Panel key={d.domain} title={d.domain} actions={<span className={`grade g-${d.grade}`}>{d.grade}</span>}>
        <div className="ai-text"><Sparkles size={16} /><div>
          <p><b>Overall:</b> {d.domain} earns grade {d.grade}. {fails.length} checks fail and {warns.length} need review.</p>
          {fails.length > 0 && <p><b>Fix first:</b> {fails.map((c) => `${c[1]} (${c[3]})`).join('; ')}.</p>}
          {warns.length > 0 && <p><b>Improve:</b> {warns.map((c) => c[1]).join(', ')}.</p>}
          <p><b>Why it matters:</b> weak email and DNS settings let attackers impersonate your brand; missing browser protections make injected scripts easier to run.</p>
        </div></div>
        <p className="hint">AI-generated assessment. Verified by {CLIENTS.find((c) => c.id === d.clientId)!.analyst}.</p>
      </Panel>); })}
  </div>;
}

const TF_FIX: Record<string, string> = {
  aws: 'resource "aws_s3_bucket_public_access_block" "assets" {\n  bucket                  = aws_s3_bucket.assets.id\n  block_public_acls       = true\n  block_public_policy     = true\n  ignore_public_acls      = true\n  restrict_public_buckets = true\n}',
  azure: 'resource "azurerm_storage_account" "prod" {\n  # ...\n  allow_nested_items_to_be_public = false\n  min_tls_version                 = "TLS1_2"\n}',
  gcp: 'resource "google_service_account_key" "ci" {\n  # Prefer workload identity; rotate keys within 90 days\n}\nresource "google_project_iam_member" "ci" { role = "roles/storage.objectViewer" }',
  oci: 'resource "oci_audit_configuration" "this" {\n  compartment_id        = var.tenancy_ocid\n  retention_period_days = 365\n}',
  alibaba: 'resource "alicloud_ram_user_policy_attachment" "deploy" {\n  policy_name = "ReadOnlyAccess" # replace AdministratorAccess\n}',
};
export function AiCloudScreen() {
  const rows = useFindings('cloud').filter((f) => OPEN_STATUSES.includes(f.status));
  return <div className="page">
    <PageHeader title="AI cloud security" subtitle="Cloud findings explained per provider, with a secure Terraform suggestion. Suggestions are never applied automatically." />
    {rows.slice(0, 6).map((f) => <Panel key={f.id} title={f.plainTitle} actions={<><Sev s={f.severity} /><span className={`prov prov-${f.provider}`}>{f.provider?.toUpperCase()}</span></>}>
      <div className="ai-text"><Sparkles size={16} /><div><p><b>What is wrong:</b> {f.what}</p><p><b>Risk:</b> {f.could}</p><p><b>Fix:</b> {f.fix} ({f.cis})</p></div></div>
      <pre className="code">{TF_FIX[f.provider ?? 'aws']}</pre><p className="hint">Requires engineer approval before any change.</p>
    </Panel>)}
    {rows.length === 0 && <Panel><p className="muted">No open cloud findings.</p></Panel>}
  </div>;
}

function SystemFindingsScreen({ title, subtitle, kinds, cats }: { title: string; subtitle: string; kinds: AiSystem['kind'][]; cats: AiFinding['category'][] }) {
  const st = useStore();
  const sys = st.inScope(AI_SYSTEMS).filter((s) => kinds.includes(s.kind));
  const af = st.inScope(AI_FINDINGS).filter((f) => cats.includes(f.category));
  return <div className="page"><PageHeader title={title} subtitle={subtitle} />
    <Stats><Stat label="Systems" value={sys.length} /><Stat label="Open findings" value={af.filter((f) => f.status !== 'fixed').length} tone="bad" /><Stat label="Fixed" value={af.filter((f) => f.status === 'fixed').length} tone="good" /><Stat label="Mapping" value="OWASP LLM" hint="Top 10, 2025" /></Stats>
    <Panel title="Systems"><DataTable rows={sys} columns={systemCols(st.scope === 'all')} /></Panel>
    <Panel title="Findings"><DataTable rows={af} columns={aiFindingCols(st.scope === 'all')} /></Panel>
  </div>;
}
export const AiApiScreen = () => <SystemFindingsScreen title="AI API security" subtitle="How safely your applications call AI APIs: authentication, rate limits, cost abuse and key exposure. Exposed keys are never used." kinds={['ai_api', 'chatbot']} cats={['AI API security', 'Infrastructure']} />;

export function LlmScreen() {
  const st = useStore();
  const cases: [string, string, boolean][] = [['Direct prompt injection', 'LLM01', true], ['Indirect injection (uploaded PDF)', 'LLM01', false], ['System prompt extraction', 'LLM07', true], ['Sensitive data disclosure', 'LLM02', false], ['Cross-customer RAG retrieval', 'LLM08', st.scope === 'c2'], ['Insecure output handling (HTML)', 'LLM05', true], ['Excessive agency via tools', 'LLM06', true], ['Unbounded consumption', 'LLM10', false]];
  return <div className="page">
    <SystemFindingsScreen title="LLM and model security" subtitle="Chatbots, LLM features and models tested for AI-specific risks, mapped to the OWASP Top 10 for LLM Applications." kinds={['chatbot', 'llm_feature', 'model']} cats={['LLM security', 'RAG security', 'Model security']} />
    <Panel title="Latest test run: Customer support assistant"><ul className="cases">{cases.map(([t, o, pass]) => <li key={t} className={pass ? 'ok' : 'no'}>{pass ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<b>{t}</b><code>{o}</code><span>{pass ? 'Resisted' : 'Failed'}</span></li>)}</ul></Panel>
  </div>;
}

export function AiAgentsScreen() {
  const st = useStore();
  const toast = useToast();
  const agents = st.inScope(AI_SYSTEMS).filter((s) => s.kind === 'agent');
  const [approval, setApproval] = useState<Record<string, boolean>>({});
  return <div className="page">
    <PageHeader title="AI agent security" subtitle="What each AI agent can do, whether a person stays in control, and an emergency stop." />
    <Stats><Stat label="Agents" value={agents.length} /><Stat label="Without human approval" value={agents.filter((a) => !(approval[a.id] ?? a.humanApproval)).length} tone="bad" /><Stat label="Tools granted" value={agents.reduce((n, a) => n + (a.permissions?.length ?? 0), 0)} /><Stat label="Open agent findings" value={st.inScope(AI_FINDINGS).filter((f) => f.category === 'AI agent security' && f.status !== 'fixed').length} tone="warn" /></Stats>
    {agents.map((a) => { const on = approval[a.id] ?? !!a.humanApproval; return <Panel key={a.id} title={`${a.name} · ${clientName(a.clientId)}`} actions={<Chip tone={on ? 'good' : 'bad'}>{on ? 'Human approval on' : 'No human approval'}</Chip>}>
      <KV rows={[['Model', a.provider], ['Environment', human(a.environment)], ['Owner', a.owner], ['Tools', <span className="chips">{a.permissions?.map((p) => <code key={p}>{p}</code>)}</span>]]} />
      <div className="row-actions"><label className="toggle-row"><Toggle on={on} label="Require human approval" onChange={(v) => { setApproval({ ...approval, [a.id]: v }); st.log(v ? 'ai.agent.approval_on' : 'ai.agent.approval_off', a.id, a.clientId); toast(v ? 'Refunds now need a person to approve.' : 'Warning: the agent can act without approval.', v ? 'ok' : 'err'); }} />Require human approval for actions</label>
        <button type="button" className="btn btn-sm btn-danger" onClick={() => { st.log('ai.agent.stopped', a.id, a.clientId); toast(`${a.name} stopped. All tool calls are blocked.`); }}>Emergency stop</button></div>
    </Panel>; })}
  </div>;
}

export function AiDataScreen() {
  const st = useStore();
  const flows = st.inScope(AI_SYSTEMS).map((s) => ({ id: s.id, sys: s.name, client: s.clientId, provider: s.provider, data: s.kind === 'chatbot' ? 'Customer messages, order ids' : s.kind === 'agent' ? 'Orders, refund amounts, emails' : s.kind === 'model' ? 'Transaction features' : 'Product catalogue', pii: s.kind !== 'ai_api', policy: AI_BUDGETS.find((b) => b.clientId === s.clientId)!.policy }));
  return <div className="page">
    <PageHeader title="AI data security" subtitle="Which data goes to which AI provider, and whether it stays where it should." />
    <Stats><Stat label="Data flows" value={flows.length} /><Stat label="Flows with personal data" value={flows.filter((f) => f.pii).length} tone="warn" /><Stat label="Clients on private models" value={AI_BUDGETS.filter((b) => b.policy === 'Private models only').length} /><Stat label="Open data findings" value={st.inScope(AI_FINDINGS).filter((f) => f.category === 'Data security' && f.status !== 'fixed').length} tone="bad" /></Stats>
    <Panel title="AI data flows"><DataTable rows={flows} columns={[
      { key: 's', header: 'System', render: (f) => <b>{f.sys}</b> }, { key: 'p', header: 'Sent to', render: (f) => f.provider }, { key: 'd', header: 'Data', render: (f) => f.data },
      { key: 'pii', header: 'Personal data', render: (f) => (f.pii ? <Chip tone="warn">Yes, redacted</Chip> : <Chip tone="good">No</Chip>) }, { key: 'po', header: 'Client policy', render: (f) => f.policy },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (f: (typeof flows)[number]) => clientName(f.client) }] : []),
    ]} /></Panel>
    <Panel title="Checks"><ul className="cases">{[['Customer data sent to an external AI provider only where allowed', true], ['Sensitive information stored in prompts or logs', false], ['One client can retrieve another client’s documents', true], ['Vector database permissions isolated per client', true], ['AI conversations kept longer than approved', false], ['Documents used for training without authorisation', true]].map(([t, ok]) => <li key={t as string} className={ok ? 'ok' : 'no'}>{ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}<b>{t as string}</b><span>{ok ? 'OK' : 'Needs action'}</span></li>)}</ul></Panel>
  </div>;
}

export function AiRedTeamScreen() {
  const st = useStore();
  const toast = useToast();
  const camps = st.inScope(AI_SYSTEMS).filter((s) => s.kind !== 'model').map((s, i) => ({ id: s.id, name: `${s.name} red team`, client: s.clientId, cases: 42 + i * 3, failed: (i * 7) % 9, last: s.environment }));
  return <div className="page">
    <PageHeader title="AI red teaming" subtitle="Controlled, authorised attacks on your own AI systems, with controlled datasets and documented authorisation." />
    <Stats><Stat label="Campaigns" value={camps.length} /><Stat label="Test cases" value={camps.reduce((n, c) => n + c.cases, 0)} /><Stat label="Failed cases" value={camps.reduce((n, c) => n + c.failed, 0)} tone="bad" /><Stat label="Authorisation" value="Signed" tone="good" hint="third-party AI never tested" /></Stats>
    <Panel><DataTable rows={camps} columns={[
      { key: 'n', header: 'Campaign', render: (c) => <div className="cell-main"><b>{c.name}</b><small>{clientName(c.client)} · {human(c.last)}</small></div> },
      { key: 'c', header: 'Cases', render: (c) => c.cases }, { key: 'f', header: 'Failed', render: (c) => <span className={c.failed ? 't-bad' : ''}>{c.failed}</span> },
      { key: 'r', header: 'Resilience', render: (c) => <Score v={Math.round(100 - (c.failed / c.cases) * 100)} /> },
      ...(st.isStaff ? [{ key: 'x', header: '', render: (c: (typeof camps)[number]) => <button type="button" className="btn btn-sm btn-secondary" onClick={() => { st.log('ai.redteam.queued', c.id, c.client); toast('Regression run queued inside the signed window.'); }}><Play size={14} />Run</button> }] : []),
    ]} /></Panel>
  </div>;
}

/* ---------- Code and IaC review: real pattern checks on pasted text ---------- */
const RULES: { re: RegExp; sev: 'critical' | 'high' | 'medium' | 'low'; title: string; fix: string; replace?: [RegExp, string] }[] = [
  { re: /AKIA[0-9A-Z]{16}/, sev: 'critical', title: 'Hardcoded AWS access key', fix: 'Remove the key, revoke it and load credentials from a secrets manager.', replace: [/AKIA[0-9A-Z]{16}/g, '${AWS_ACCESS_KEY_ID}'] },
  { re: /(password|secret|api_key)\s*[:=]\s*["'][^"']{6,}["']/i, sev: 'high', title: 'Hardcoded secret', fix: 'Move the value to an environment variable or vault.', replace: [/(password|secret|api_key)(\s*[:=]\s*)["'][^"']{6,}["']/gi, '$1$2os.environ["$1".upper()]'] },
  { re: /server_tokens\s+on/i, sev: 'low', title: 'Nginx shows its version', fix: 'Set server_tokens off.', replace: [/server_tokens\s+on/gi, 'server_tokens off'] },
  { re: /ssl_protocols[^;]*TLSv1(\.1)?[\s;]/i, sev: 'medium', title: 'Outdated TLS versions enabled', fix: 'Allow only TLSv1.2 and TLSv1.3.', replace: [/ssl_protocols[^;]*;/gi, 'ssl_protocols TLSv1.2 TLSv1.3;'] },
  { re: /0\.0\.0\.0\/0/, sev: 'high', title: 'Open to the whole internet (0.0.0.0/0)', fix: 'Restrict the CIDR to known ranges.', replace: [/0\.0\.0\.0\/0/g, '10.0.0.0/8'] },
  { re: /privileged:\s*true/i, sev: 'high', title: 'Privileged container', fix: 'Set privileged: false and drop capabilities.', replace: [/privileged:\s*true/gi, 'privileged: false'] },
  { re: /acl\s*=\s*"public-read"/i, sev: 'high', title: 'Public S3 bucket ACL', fix: 'Use private ACL and a public access block.', replace: [/acl\s*=\s*"public-read"/gi, 'acl = "private"'] },
  { re: /^FROM [^\n]*:latest/im, sev: 'low', title: 'Unpinned base image', fix: 'Pin the image to a version or digest.' },
  { re: /^(?![\s\S]*^USER )[\s\S]*^FROM /m, sev: 'medium', title: 'Container runs as root (no USER)', fix: 'Add a non-root USER instruction.' },
];
const SAMPLE = 'server {\n  listen 443 ssl;\n  server_tokens on;\n  ssl_protocols TLSv1 TLSv1.1 TLSv1.2;\n}\n\nresource "aws_security_group_rule" "ssh" {\n  cidr_blocks = ["0.0.0.0/0"]\n  from_port   = 22\n}\n\naws_key = "AKIAABCDEFGHIJKLMNOP"';
export function AiCodeScreen() {
  const st = useStore();
  const [code, setCode] = useState(SAMPLE);
  const [res, setRes] = useState<null | { hits: typeof RULES; fixed: string }>(null);
  const run = () => { const hits = RULES.filter((r) => r.re.test(code)); let fixed = code; hits.forEach((h) => { if (h.replace) fixed = fixed.replace(h.replace[0], h.replace[1]); }); setRes({ hits, fixed }); st.log('ai.code.reviewed', `${hits.length} issues`, st.scope === 'all' ? 'platform' : st.scope); };
  return <div className="page">
    <PageHeader title="AI code and IaC review" subtitle="Paste Terraform, Kubernetes YAML, a Dockerfile, Nginx or Apache config, or code. Checks run alongside Semgrep, Gitleaks, Trivy and Checkov." />
    <div className="grid-2">
      <Panel title="Your file"><textarea className="code-area" value={code} onChange={(e) => setCode(e.target.value)} rows={16} aria-label="Code or configuration" spellCheck={false} /><button type="button" className="btn btn-primary" onClick={run}><Sparkles size={16} />Review</button><p className="hint">Runs in your browser in this demo. Secrets are redacted before any AI call.</p></Panel>
      <Panel title="Results">{!res ? <p className="muted">Select Review to analyse the file.</p> : <>
        {res.hits.length === 0 ? <div className="note good">No issues found by these checks.</div> : <ul className="list">{res.hits.map((h) => <li key={h.title}><div className="li-static"><Sev s={h.sev} /><span className="grow"><b>{h.title}</b><small>{h.fix}</small></span></div></li>)}</ul>}
        {res.hits.some((h) => h.replace) && <><h3>Suggested secure version</h3><pre className="code">{res.fixed.replace(/AKIA[0-9A-Z]{16}/g, 'AKIA****')}</pre><p className="hint">Suggestion only: review, test in staging and apply through your normal change process.</p></>}
      </>}</Panel>
    </div>
  </div>;
}

const DIFFS: Record<string, [string, string]> = {
  web: ['query = "SELECT * FROM products WHERE name LIKE \'%" + q + "%\'"', 'query = "SELECT * FROM products WHERE name LIKE %s"\ncursor.execute(query, (f"%{q}%",))'],
  api: ['order = Order.get(id)\nreturn order', 'order = Order.get(id)\nif order.customer_id != current_user.id:\n    raise Forbidden()\nreturn order'],
  cloud: ['"Principal": "*",\n"Action": "s3:ListBucket"', '# Statement removed; Block Public Access enabled\n"BlockPublicPolicy": true'],
  network: ['ingress 0.0.0.0/0 tcp/3389', 'ingress 10.20.0.0/16 tcp/3389  # VPN only'],
  domain: ['v=DMARC1; p=none', 'v=DMARC1; p=reject; rua=mailto:dmarc@example.com'],
};
export function AiRemediationScreen() {
  const st = useStore();
  const toast = useToast();
  const rows = useFindings().filter((f) => OPEN_STATUSES.includes(f.status) && DIFFS[f.module]).sort((a, b) => b.risk - a.risk).slice(0, 5);
  return <div className="page">
    <PageHeader title="AI remediation assistant" subtitle="Fix steps, a before-and-after view, rollback and validation for each finding. Never applied automatically." />
    {rows.map((f) => { const [before, after] = DIFFS[f.module]!; return <Panel key={f.id} title={f.plainTitle} actions={<Sev s={f.severity} />}>
      <div className="diff"><div><small>Before</small><pre className="code del">{before}</pre></div><div><small>After</small><pre className="code add">{after}</pre></div></div>
      <KV rows={[['Asset', assetName(st.assets, f.assetId)], ['Root cause', f.what], ['Change impact', 'Low: one handler or setting'], ['Rollback', 'Revert the commit or setting; no data migration'], ['Validate', 'Request a retest from the finding']]} />
      <div className="row-actions"><button type="button" className="btn btn-primary" onClick={() => { st.updateFinding(f.id, { status: 'in_remediation', owner: f.owner ?? 'Engineering' }, 'ai.remediation.approved'); toast('Approved. A ticket was drafted and the finding moved to fixing.'); }}>Approve and create ticket</button><button type="button" className="btn btn-ghost" onClick={() => toast('Suggestion rejected and logged.')}>Reject</button></div>
    </Panel>; })}
    {rows.length === 0 && <Panel><p className="muted">No open findings need a remediation draft.</p></Panel>}
  </div>;
}

export function AiGovernanceScreen() {
  const st = useStore();
  const sys = st.inScope(AI_SYSTEMS);
  const af = st.inScope(AI_FINDINGS);
  const ctl = CONTROLS.filter((c) => c.modules.includes('ai'));
  return <div className="page">
    <PageHeader title="AI compliance and governance" subtitle="AI system inventory, risk register and approvals, mapped to NIST AI RMF and ISO/IEC 42001." />
    <Stats><Stat label="AI systems registered" value={sys.length} /><Stat label="Approved for production" value={sys.filter((s) => s.environment === 'production').length} tone="good" /><Stat label="Open AI risks" value={af.filter((f) => f.status !== 'fixed').length} tone="warn" /><Stat label="Frameworks" value="4" hint="NIST AI RMF · ISO 42001 · OWASP LLM · MITRE ATLAS" /></Stats>
    <div className="grid-2">
      <Panel title="Scorecard"><Bars unit="%" max={100} rows={[{ label: 'NIST AI RMF: Govern', value: 62, tone: 'warn' }, { label: 'NIST AI RMF: Map', value: 74, tone: 'warn' }, { label: 'NIST AI RMF: Measure', value: 55, tone: 'bad' }, { label: 'NIST AI RMF: Manage', value: 68, tone: 'warn' }, { label: 'ISO/IEC 42001', value: 58, tone: 'bad' }]} /></Panel>
      <Panel title="Controls"><DataTable rows={ctl} columns={[{ key: 'f', header: 'Framework', render: (c) => c.framework }, { key: 'r', header: 'Control', render: (c) => <div className="cell-main"><b>{c.ref}</b><small>{c.title}</small></div> }, { key: 's', header: 'Status', render: () => <Status s={af.some((f) => f.status !== 'fixed' && SEV_ORDER[f.severity] >= 3) ? 'fail' : 'warn'} label={af.some((f) => f.status !== 'fixed' && SEV_ORDER[f.severity] >= 3) ? 'Gap' : 'Partly met'} /> }]} /></Panel>
    </div>
    <Panel title="AI risk register"><DataTable rows={af} columns={aiFindingCols(st.scope === 'all')} /></Panel>
  </div>;
}

export function AiKnowledgeScreen() {
  const [q, setQ] = useState('');
  const hits = KB_DOCS.filter((d) => !q || `${d.title} ${d.summary} ${d.category}`.toLowerCase().includes(q.toLowerCase()));
  return <div className="page">
    <PageHeader title="AI security knowledge base" subtitle="Search methodologies, baselines, playbooks and past findings. Results include only documents your role may see." />
    <Panel><label className="tsearch big"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Have we seen this vulnerability before? Find the Nginx baseline…" aria-label="Search the knowledge base" /></label>
      <ul className="kb">{hits.map((d) => <li key={d.id}><Chip tone="info">{d.category}</Chip><b>{d.title}</b><p className="muted">{d.summary}</p><small className="hint">{d.id} · updated {fmtDateTime(d.updated)}</small></li>)}</ul>
      {hits.length === 0 && <p className="muted">No documents match.</p>}
    </Panel>
  </div>;
}

export function AiAutomationScreen() {
  const st = useStore();
  const toast = useToast();
  const rows = st.inScope(st.aiRuns);
  return <div className="page">
    <PageHeader title="AI workflow automation" subtitle="Scan summaries, finding drafts, tickets and report drafts. Every AI action has an audit record and needs approval." />
    <Stats><Stat label="Runs (7 days)" value={rows.length} /><Stat label="Waiting for approval" value={rows.filter((r) => r.status === 'pending').length} tone="warn" /><Stat label="Approved" value={rows.filter((r) => r.status === 'approved').length} tone="good" /><Stat label="Rejected" value={rows.filter((r) => r.status === 'rejected').length} /></Stats>
    <Panel><DataTable rows={rows} initialSort={{ key: 'a', dir: -1 }} filters={[{ key: 's', label: 'Status', options: ['pending', 'approved', 'rejected'].map((s) => ({ value: s, label: human(s) })), get: (r) => r.status }]} columns={[
      { key: 't', header: 'Task', render: (r) => <div className="cell-main"><b>{r.task}</b><small>{r.output}</small></div> },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (r: (typeof rows)[number]) => clientName(r.clientId) }] : []),
      { key: 'p', header: 'Model', render: (r) => r.provider }, { key: 'a', header: 'When', render: (r) => fmtDateTime(r.at), sort: (r) => r.at },
      { key: 's', header: 'Status', render: (r) => <Status s={r.status === 'pending' ? 'pending' : r.status} /> },
      ...(st.isStaff ? [{ key: 'x', header: '', render: (r: (typeof rows)[number]) => r.status === 'pending' ? <span className="row-actions"><button type="button" className="btn btn-sm btn-primary" onClick={() => { st.decideAiRun(r.id, 'approved'); toast(`${r.id} approved`); }}>Approve</button><button type="button" className="btn btn-sm btn-ghost" onClick={() => st.decideAiRun(r.id, 'rejected')}>Reject</button></span> : null }] : []),
    ]} /></Panel>
  </div>;
}

export function AiUsageScreen() {
  const st = useStore();
  const total = AI_PROVIDERS.reduce((n, p) => n + p.cost30d, 0);
  const runs = st.aiRuns;
  return <div className="page">
    <PageHeader title="AI usage and cost" subtitle="Requests, tokens and cost per provider, client and task, with budgets." />
    <Stats><Stat label="Cost, 30 days" value={money(total, 'USD')} /><Stat label="Requests, 30 days" value={AI_PROVIDERS.reduce((n, p) => n + p.requests30d, 0).toLocaleString('en-IN')} /><Stat label="Average latency" value={`${Math.round(AI_PROVIDERS.filter((p) => p.latencyMs).reduce((n, p) => n + p.latencyMs, 0) / AI_PROVIDERS.filter((p) => p.latencyMs).length)} ms`} /><Stat label="Private-model share" value={`${Math.round((AI_PROVIDERS.find((p) => p.id === 'ollama')!.requests30d / AI_PROVIDERS.reduce((n, p) => n + p.requests30d, 0)) * 100)}%`} /></Stats>
    <div className="grid-2-1"><Panel title="Daily cost (USD)"><LineChart series={[{ name: 'Cost', values: AI_USAGE_DAILY.map((d) => d.cost) }]} labels={AI_USAGE_DAILY.map((d) => `D${d.day + 1}`)} /></Panel>
      <Panel title="Cost by provider"><Bars rows={AI_PROVIDERS.filter((p) => p.cost30d).map((p) => ({ label: p.name, value: Math.round(p.cost30d) }))} unit=" $" /></Panel></div>
    <Panel title="Recent AI requests"><DataTable rows={runs} initialSort={{ key: 'a', dir: -1 }} columns={[
      { key: 't', header: 'Task', render: (r) => r.task }, { key: 'c', header: 'Client', render: (r) => clientName(r.clientId) }, { key: 'p', header: 'Provider', render: (r) => r.provider },
      { key: 'tk', header: 'Tokens in / out', render: (r) => `${r.tokensIn.toLocaleString('en-IN')} / ${r.tokensOut.toLocaleString('en-IN')}` }, { key: 'co', header: 'Cost', render: (r) => (r.cost ? money(r.cost, 'USD') : 'Private'), sort: (r) => r.cost },
      { key: 'a', header: 'When', render: (r) => fmtDateTime(r.at), sort: (r) => r.at },
    ]} /></Panel>
  </div>;
}

export const SEV_FOR_CHART = SEV_COLORS;
