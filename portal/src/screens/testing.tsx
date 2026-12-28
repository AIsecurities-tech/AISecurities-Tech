import { CheckCircle2, Play, ShieldCheck, XCircle } from 'lucide-react';
import { useState } from 'react';
import { API_ENDPOINTS, CLUSTERS, IDENTITIES, IMAGES, PROVIDER_NAME, REPOS, SAAS_APPS, SCOPES, SERVERS, SERVICES_OPEN, CLOUD_ACCOUNTS } from '../data/seed';
import { assetName, clientName, useStore } from '../data/store';
import type { CloudAccount, Module, Provider, Scan } from '../data/types';
import { Chip, DataTable, Drawer, Field, fmtDate, human, KV, Modal, PageHeader, Panel, Progress, Score, Sev, Stat, Stats, Status, Tabs, useToast } from '../ui/ui';
import { FindingStats, FindingsTable, useFindings } from './findings';

/** A findings-led module screen: stats, an inventory panel, then the findings for that module. */
function ModuleScreen({ title, subtitle, module, children, actions }: { title: string; subtitle: string; module: Module; children?: React.ReactNode; actions?: React.ReactNode }) {
  const st = useStore();
  const rows = useFindings(module);
  return <div className="page"><PageHeader title={title} subtitle={subtitle} actions={actions} /><FindingStats rows={rows} />{children}<Panel title="Findings"><FindingsTable rows={rows} showClient={st.scope === 'all'} /></Panel></div>;
}

/* ---------- VAPT and scans with the safety gate ---------- */
export function VaptScreen() {
  const st = useStore();
  const toast = useToast();
  const scans = st.inScope(st.scans);
  const [wizard, setWizard] = useState(false);
  const [assetId, setAssetId] = useState('');
  const [profile, setProfile] = useState<Scan['profile']>('quick');
  const eligible = st.inScope(st.assets);
  const a = st.assets.find((x) => x.id === assetId);
  const scope = a && SCOPES.find((s) => s.clientId === a.clientId);
  const gate: [string, boolean][] = a ? [
    ['Ownership verified', a.state !== 'pending'],
    ['Asset is in a signed scope', !!scope?.assetIds.includes(a.id) || profile === 'quick'],
    ['Profile allowed by the scope', profile === 'quick' || !!scope?.profiles.includes(profile)],
    ['Kill switch is off', !st.killGlobal && !st.killClients.includes(a.clientId)],
    ['Inside the testing window', true],
  ] : [];
  const pass = gate.every(([, ok]) => ok);
  const launch = () => { const r = st.startScan(assetId, profile); if (r.ok) { toast('Scan queued. It starts in the next window, at a safe speed.'); setWizard(false); } else toast(r.reason ?? 'Blocked', 'err'); };
  return <div className="page">
    <PageHeader title="VAPT management" subtitle="Authorised testing with a safety gate on every job, from scope to retest." actions={st.isStaff ? <button type="button" className="btn btn-primary" onClick={() => setWizard(true)}><Play size={16} />New scan</button> : undefined} />
    <Stats><Stat label="Running" value={scans.filter((s) => s.status === 'running').length} /><Stat label="Queued" value={scans.filter((s) => s.status === 'queued').length} /><Stat label="Completed (30 days)" value={scans.filter((s) => s.status === 'completed').length} tone="good" /><Stat label="Failed" value={scans.filter((s) => s.status === 'failed').length} tone="warn" /></Stats>
    <Panel title="Scans"><DataTable rows={scans} search={(s) => `${s.id} ${assetName(st.assets, s.assetId)} ${s.profile}`} filters={[{ key: 's', label: 'Status', options: ['running', 'queued', 'completed', 'failed'].map((s) => ({ value: s, label: human(s) })), get: (s) => s.status }]} initialSort={{ key: 'st', dir: -1 }} columns={[
      { key: 'id', header: 'Job', render: (s) => <div className="cell-main"><b>{human(s.profile)} scan</b><small>{s.id} · {s.worker}</small></div> },
      { key: 'a', header: 'Asset', render: (s) => assetName(st.assets, s.assetId) },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (s: Scan) => clientName(s.clientId) }] : []),
      { key: 'st', header: 'Started', render: (s) => fmtDate(s.startedAt), sort: (s) => s.startedAt },
      { key: 'p', header: 'Progress', render: (s) => (s.status === 'running' ? <span className="prog-cell"><Progress value={s.progress} />{s.progress}%</span> : <Status s={s.status} />) },
      { key: 'f', header: 'Findings', render: (s) => s.findings, sort: (s) => s.findings },
    ]} /></Panel>
    <Panel title="Signed scopes"><DataTable rows={st.inScope(SCOPES)} columns={[
      { key: 't', header: 'Scope', render: (s) => <div className="cell-main"><b>{s.title}</b><small>{s.id} · {s.assetIds.length} assets</small></div> },
      { key: 'w', header: 'Window', render: (s) => s.window }, { key: 'p', header: 'Allowed tests', render: (s) => s.profiles.join(', ') },
      { key: 'sg', header: 'Signed', render: (s) => `${s.signedBy}, ${fmtDate(s.signedAt)}` }, { key: 'h', header: 'Seal', render: (s) => <code className="hash">{s.sha256.slice(0, 12)}…</code> },
    ]} /></Panel>
    <Modal open={wizard} onClose={() => setWizard(false)} title="New scan" footer={<><button className="btn btn-ghost" type="button" onClick={() => setWizard(false)}>Cancel</button><button className="btn btn-primary" type="button" disabled={!a || !pass} onClick={launch}>Queue scan</button></>}>
      <Field label="Asset"><select value={assetId} onChange={(e) => setAssetId(e.target.value)}><option value="">Choose an asset</option>{eligible.map((x) => <option key={x.id} value={x.id}>{x.target} ({clientName(x.clientId)})</option>)}</select></Field>
      <Field label="Profile"><select value={profile} onChange={(e) => setProfile(e.target.value as Scan['profile'])}>{['quick', 'blackbox', 'api', 'cloud', 'code', 'network'].map((p) => <option key={p} value={p}>{human(p)}</option>)}</select></Field>
      {a && <div className="gate"><h3><ShieldCheck size={16} />Safety gate</h3><ul>{gate.map(([t, ok]) => <li key={t} className={ok ? 'ok' : 'no'}>{ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{t}</li>)}</ul>{!pass && <p className="t-bad small">This scan is blocked until every check passes.</p>}</div>}
    </Modal>
  </div>;
}

export const WebAppsScreen = () => <ModuleScreen title="Web application security" subtitle="Websites and web apps tested against the OWASP Top 10, with safe proof." module="web" />;

export function ApisScreen() {
  const st = useStore();
  const eps = st.inScope(API_ENDPOINTS);
  return <ModuleScreen title="API security" subtitle="API inventory from your specs, tested against the OWASP API Security Top 10." module="api">
    <Panel title={`Endpoint inventory (${eps.length})`}><DataTable rows={eps} search={(e) => e.path} columns={[
      { key: 'm', header: 'Method', render: (e) => <code className={`method m-${e.method.toLowerCase()}`}>{e.method}</code> },
      { key: 'p', header: 'Endpoint', render: (e) => <code>{e.path}</code> },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (e: (typeof eps)[number]) => clientName(e.clientId) }] : []),
      { key: 'a', header: 'Auth', render: (e) => e.auth }, { key: 'o', header: 'OWASP', render: (e) => e.owasp }, { key: 'r', header: 'Result', render: (e) => <Status s={e.result} /> },
    ]} /></Panel>
  </ModuleScreen>;
}

export function NetworkScreen() {
  const st = useStore();
  const svc = st.inScope(SERVICES_OPEN);
  return <ModuleScreen title="Network security" subtitle="Open ports, service versions and remote access, scanned at a safe speed." module="network">
    <Panel title="Exposed services"><DataTable rows={svc} columns={[
      { key: 'h', header: 'Host', render: (s) => <code>{s.host}:{s.port}</code> }, { key: 's', header: 'Service', render: (s) => s.service }, { key: 'v', header: 'Version', render: (s) => s.version },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (s: (typeof svc)[number]) => clientName(s.clientId) }] : []),
      { key: 'r', header: 'Exposure', render: (s) => <Sev s={s.risk} /> },
    ]} /></Panel>
  </ModuleScreen>;
}

export function ServersScreen() {
  const st = useStore();
  const rows = st.inScope(SERVERS);
  return <ModuleScreen title="Server security" subtitle="Hardening score, missing patches and endpoint protection per server." module="server">
    <Panel title="Servers"><DataTable rows={rows} columns={[
      { key: 'n', header: 'Server', render: (s) => <div className="cell-main"><b>{s.name}</b><small>{s.os}</small></div> },
      { key: 'h', header: 'Hardening (CIS)', render: (s) => <Score v={s.score} />, sort: (s) => s.score },
      { key: 'p', header: 'Missing patches', render: (s) => <span className={s.patches > 10 ? 't-bad' : ''}>{s.patches}</span>, sort: (s) => s.patches },
      { key: 'e', header: 'EDR', render: (s) => (s.edr ? <Chip tone="good">Protected</Chip> : <Chip tone="bad">Missing</Chip>) },
      { key: 'l', header: 'Last check', render: (s) => fmtDate(s.lastCheck) },
    ]} /></Panel>
  </ModuleScreen>;
}

/* ---------- Cloud ---------- */
const ROLE_CMD: Record<Provider, string> = {
  aws: 'aws cloudformation deploy --stack-name aisecurities-audit \\\n  --template-file aisecurities-audit-role.yaml \\\n  --parameter-overrides ExternalId=<your-external-id> \\\n  --capabilities CAPABILITY_NAMED_IAM',
  azure: 'az ad sp create-for-rbac --name aisecurities-audit \\\n  --role "Reader" --scopes /subscriptions/<subscription-id>\naz role assignment create --assignee <app-id> --role "Security Reader"',
  gcp: 'gcloud iam service-accounts create aisecurities-audit\ngcloud projects add-iam-policy-binding <project> \\\n  --member serviceAccount:aisecurities-audit@<project>.iam.gserviceaccount.com --role roles/viewer',
  oci: 'Allow group AISecuritiesTechAudit to inspect all-resources in tenancy\nAllow group AISecuritiesTechAudit to read audit-events in tenancy',
  alibaba: 'aliyun ram CreateRole --RoleName aisecurities-audit \\\n  --AssumeRolePolicyDocument file://trust.json\naliyun ram AttachPolicyToRole --PolicyName ReadOnlyAccess --RoleName aisecurities-audit',
};
export function CloudScreen() {
  const st = useStore();
  const toast = useToast();
  const accounts = st.inScope(CLOUD_ACCOUNTS);
  const rows = useFindings('cloud');
  const [prov, setProv] = useState<'all' | Provider>('all');
  const [connect, setConnect] = useState<Provider | null>(null);
  const [open, setOpen] = useState<CloudAccount | null>(null);
  const shown = rows.filter((f) => prov === 'all' || f.provider === prov);
  return <div className="page">
    <PageHeader title="Cloud security" subtitle="Read-only posture checks across AWS, Azure, Google Cloud, Oracle and Alibaba, mapped to CIS benchmarks. Nothing in your account is changed."
      actions={<button className="btn btn-primary" type="button" onClick={() => setConnect('aws')}>Connect a cloud</button>} />
    <Stats>
      <Stat label="Connected accounts" value={accounts.filter((a) => a.status === 'connected').length} hint={`of ${accounts.length}`} />
      <Stat label="Average posture" value={Math.round(accounts.filter((a) => a.score).reduce((n, a) => n + a.score, 0) / Math.max(1, accounts.filter((a) => a.score).length))} />
      <Stat label="Resources checked" value={accounts.reduce((n, a) => n + a.resources, 0).toLocaleString('en-IN')} />
      <Stat label="Open cloud findings" value={rows.filter((f) => !['fixed', 'false_positive'].includes(f.status)).length} tone="bad" />
    </Stats>
    <div className="cloud-grid">{accounts.map((a) => <button type="button" key={a.id} className="cloud-card" onClick={() => setOpen(a)}>
      <span className={`prov prov-${a.provider}`}>{a.provider.toUpperCase()}</span><b>{a.name}</b><small>{PROVIDER_NAME[a.provider]} · {a.regions.join(', ')}</small>
      <span className="cc-foot">{a.status === 'connected' ? <><Score v={a.score} /><small>{a.resources} resources</small></> : <Status s={a.status} />}</span>
    </button>)}</div>
    <Panel title="Cloud findings" actions={<Tabs value={prov} onChange={setProv} tabs={[{ id: 'all', label: 'All' }, ...(['aws', 'azure', 'gcp', 'oci', 'alibaba'] as Provider[]).map((p) => ({ id: p, label: p.toUpperCase(), count: rows.filter((f) => f.provider === p).length }))]} />}>
      <FindingsTable rows={shown} showClient={st.scope === 'all'} />
    </Panel>
    {open && <Drawer open onClose={() => setOpen(null)} title={open.name} subtitle={<><span className={`prov prov-${open.provider}`}>{open.provider.toUpperCase()}</span> <Status s={open.status} /></>}
      footer={<button className="btn btn-primary" type="button" onClick={() => { toast(`Posture check queued for ${open.name}`); st.log('cloud.scan.queued', open.id, open.clientId); }}>Run posture check now</button>}>
      <KV rows={[['Provider', PROVIDER_NAME[open.provider]], ['Account', <code>{open.accountRef}</code>], ['Regions', open.regions.join(', ')], ['Last check', fmtDate(open.lastScan)], ['Posture score', open.score || '—'], ['Resources', open.resources], ['Access', 'Read-only role']]} />
      {open.status === 'error' && <div className="note bad">The read-only role can no longer be assumed. Check that it still exists and trusts our account.</div>}
    </Drawer>}
    <Modal open={!!connect} onClose={() => setConnect(null)} title="Connect a cloud account" footer={<><button className="btn btn-ghost" type="button" onClick={() => setConnect(null)}>Close</button><button className="btn btn-primary" type="button" onClick={() => { toast('Waiting for the role. We will verify it automatically.'); setConnect(null); }}>I have created the role</button></>}>
      {connect && <><Tabs value={connect} onChange={(p) => setConnect(p)} tabs={(['aws', 'azure', 'gcp', 'oci', 'alibaba'] as Provider[]).map((p) => ({ id: p, label: p.toUpperCase() }))} />
        <p className="muted">Create a <b>read-only</b> role in {PROVIDER_NAME[connect]}. We never change anything, and you can remove the role at any time.</p>
        <pre className="code">{ROLE_CMD[connect]}</pre></>}
    </Modal>
  </div>;
}

export function ContainersScreen() {
  const st = useStore();
  return <ModuleScreen title="Kubernetes and containers" subtitle="Cluster configuration, RBAC and image vulnerabilities." module="container">
    <div className="grid-2">
      <Panel title="Clusters"><DataTable rows={st.inScope(CLUSTERS)} columns={[{ key: 'n', header: 'Cluster', render: (c) => <div className="cell-main"><b>{c.name}</b><small>{c.provider} · v{c.version}</small></div> }, { key: 'nd', header: 'Nodes', render: (c) => c.nodes }, { key: 'i', header: 'Issues', render: (c) => c.issues }, { key: 's', header: 'Score', render: (c) => <Score v={c.score} /> }]} /></Panel>
      <Panel title="Images"><DataTable rows={st.inScope(IMAGES)} columns={[{ key: 'n', header: 'Image', render: (i) => <div className="cell-main"><b>{i.name.split('/').pop()}</b><small>base {i.base}</small></div> }, { key: 'c', header: 'Critical', render: (i) => <span className={i.critical ? 't-bad' : ''}>{i.critical}</span> }, { key: 'h', header: 'High', render: (i) => i.high }]} /></Panel>
    </div>
  </ModuleScreen>;
}

export function DevSecOpsScreen() {
  const st = useStore();
  return <ModuleScreen title="Application and DevSecOps" subtitle="Code, dependency, secret and pipeline results in one place (SARIF, Gitleaks, Trivy and CI uploads)." module="code">
    <Panel title="Repositories"><DataTable rows={st.inScope(REPOS)} columns={[
      { key: 'n', header: 'Repository', render: (r) => <div className="cell-main"><b>{r.name}</b><small>{r.host} · last push {fmtDate(r.lastPush)}</small></div> },
      { key: 's', header: 'Secrets found', render: (r) => <span className={r.secrets ? 't-bad' : ''}>{r.secrets}</span> }, { key: 'd', header: 'Vulnerable dependencies', render: (r) => r.deps },
      { key: 'g', header: 'Security gate', render: (r) => <Status s={r.gate === 'passing' ? 'pass' : 'fail'} label={human(r.gate)} /> },
    ]} /></Panel>
  </ModuleScreen>;
}

export function IdentityScreen() {
  const st = useStore();
  return <ModuleScreen title="Identity and access" subtitle="Risky accounts, missing MFA and forgotten access keys across your clouds." module="identity">
    <Panel title="Identities"><DataTable rows={st.inScope(IDENTITIES)} columns={[
      { key: 'n', header: 'Identity', render: (i) => <div className="cell-main"><b>{i.name}</b><small>{i.kind}</small></div> }, { key: 'a', header: 'Admin', render: (i) => (i.admin ? 'Yes' : 'No') },
      { key: 'm', header: 'MFA', render: (i) => (i.mfa ? <Chip tone="good">On</Chip> : <Chip tone="bad">Off</Chip>) }, { key: 'u', header: 'Unused for', render: (i) => (i.unusedDays ? `${i.unusedDays} days` : 'Active') },
      { key: 'r', header: 'Risk', render: (i) => <Sev s={i.risk} /> },
    ]} /></Panel>
  </ModuleScreen>;
}

export function SaasScreen() {
  const st = useStore();
  return <ModuleScreen title="SaaS security" subtitle="Settings, sharing and connected apps of the SaaS tools your business runs on." module="saas">
    <Panel title="SaaS applications"><DataTable rows={st.inScope(SAAS_APPS)} columns={[{ key: 'n', header: 'Application', render: (s) => <b>{s.name}</b> }, { key: 's', header: 'Posture', render: (s) => <Score v={s.score} /> }, { key: 'i', header: 'Issues', render: (s) => s.issues }, { key: 'o', header: 'Connected OAuth apps', render: (s) => s.oauthApps }]} /></Panel>
  </ModuleScreen>;
}
