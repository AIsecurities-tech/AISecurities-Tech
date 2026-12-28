import { ArrowRight, Inbox, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROLE_LABEL } from '../auth/types';
import { AI_FINDINGS, CLIENTS, CLOUD_ACCOUNTS, ENGAGEMENTS, SCOPES, SCORE_TREND } from '../data/seed';
import { assetName, clientName, OPEN_STATUSES, useStore } from '../data/store';
import type { Finding, Request, Severity } from '../data/types';
import { ago, DataTable, Donut, Drawer, Field, fmtDate, human, KV, LineChart, Modal, PageHeader, Panel, Progress, Risk, Score, Sev, SEV_COLORS, Stat, Stats, Status, useToast } from '../ui/ui';
import { FindingDrawer, SEV_ORDER, useFindings } from './findings';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export function DashboardScreen() {
  const { user } = useAuth();
  const st = useStore();
  const rows = useFindings();
  const [open, setOpen] = useState<Finding | null>(null);
  const clients = st.scope === 'all' ? CLIENTS.map((c) => c.id) : [st.scope];
  const trend = Array.from({ length: 12 }, (_, w) => Math.round(clients.reduce((n, c) => n + SCORE_TREND[c]![w]!, 0) / clients.length));
  const score = trend[trend.length - 1]!;
  const openF = rows.filter((f) => OPEN_STATUSES.includes(f.status));
  const bySev = (['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => ({ name: human(s), value: openF.filter((f) => f.severity === s).length, color: SEV_COLORS[s] }));
  const fixed = rows.filter((f) => f.status === 'fixed').length;
  const top = [...openF].sort((a, b) => b.risk - a.risk).slice(0, 5);
  const cloud = st.inScope(CLOUD_ACCOUNTS);
  const ai = st.inScope(AI_FINDINGS).filter((a) => a.status !== 'fixed');
  const weeks = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);
  return <div className="page">
    <PageHeader eyebrow={`${ROLE_LABEL[user!.role]} · ${st.scope === 'all' ? 'All clients' : clientName(st.scope)}`} title={`${greeting()}, ${user!.name.split(' ')[0]}`} subtitle="Here is where security stands today."
      actions={<><Link className="btn btn-secondary" to="/app/reports">Reports</Link><Link className="btn btn-primary" to="/app/requests">New request</Link></>} />
    <Stats>
      <Stat label="Security score" value={score} tone={score >= 75 ? 'good' : score >= 60 ? 'warn' : 'bad'} hint={`${trend[11]! - trend[7]! >= 0 ? '+' : ''}${trend[11]! - trend[7]!} in 4 weeks`} />
      <Stat label="Critical and high" value={openF.filter((f) => SEV_ORDER[f.severity] >= 3).length} tone="bad" hint="open findings" />
      <Stat label="Fixed and verified" value={fixed} tone="good" hint={`of ${rows.length} findings`} />
      <Stat label="Assets protected" value={st.inScope(st.assets).filter((a) => a.state !== 'pending').length} hint={`${st.inScope(st.assets).filter((a) => a.state === 'pending').length} waiting for ownership proof`} />
    </Stats>
    <div className="grid-2-1">
      <Panel title="Security score, last 12 weeks"><LineChart series={[{ name: 'Score', values: trend }]} labels={weeks} /></Panel>
      <Panel title="Open findings by severity"><Donut parts={bySev} label="Open findings" /></Panel>
    </div>
    <div className="grid-2">
      <Panel title="Fix these first" actions={<Link className="text-link" to="/app/findings">All findings <ArrowRight size={14} /></Link>}>
        <ul className="list">{top.map((f) => <li key={f.id}><button type="button" onClick={() => setOpen(f)}><Sev s={f.severity} /><span className="grow"><b>{f.plainTitle}</b><small>{assetName(st.assets, f.assetId)}{st.scope === 'all' ? ` · ${clientName(f.clientId)}` : ''}</small></span><Risk v={f.risk} /></button></li>)}</ul>
      </Panel>
      <Panel title="Recent activity" actions={st.isStaff ? <Link className="text-link" to="/app/audit">Audit log <ArrowRight size={14} /></Link> : undefined}>
        <ul className="activity">{st.inScope(st.audit).slice(-6).reverse().map((e) => <li key={e.id}><span className="dot" /><div><b>{human(e.action.replace('.', ' '))}</b><small>{e.actor} · {e.target} · {ago(e.at)}</small></div></li>)}</ul>
      </Panel>
    </div>
    <div className="grid-3">
      <Panel title="Cloud posture" actions={<Link className="text-link" to="/app/cloud">Open <ArrowRight size={14} /></Link>}>{cloud.map((c) => <div className="mini-row" key={c.id}><span className={`prov prov-${c.provider}`}>{c.provider.toUpperCase()}</span><span className="grow">{c.name}</span>{c.status === 'connected' ? <Score v={c.score} /> : <Status s={c.status} />}</div>)}</Panel>
      <Panel title="AI security" actions={<Link className="text-link" to="/app/ai-dashboard">Open <ArrowRight size={14} /></Link>}><div className="big-num">{ai.length}<small>open AI findings</small></div>{['LLM security', 'RAG security', 'AI agent security', 'Data security'].map((c) => <div className="mini-row" key={c}><span className="grow">{c}</span><b>{ai.filter((a) => a.category === c).length}</b></div>)}</Panel>
      <Panel title="Testing" actions={<Link className="text-link" to="/app/vapt">Open <ArrowRight size={14} /></Link>}>{st.inScope(st.scans).filter((s) => s.status === 'running' || s.status === 'queued').slice(0, 4).map((s) => <div className="mini-row" key={s.id}><span className="grow">{human(s.profile)} · {assetName(st.assets, s.assetId)}</span>{s.status === 'running' ? <Progress value={s.progress} /> : <Status s={s.status} />}</div>)}{st.inScope(st.scans).every((s) => s.status !== 'running' && s.status !== 'queued') && <p className="muted small">No scans running.</p>}</Panel>
    </div>
    <FindingDrawer finding={open} onClose={() => setOpen(null)} />
  </div>;
}

export function RequestsScreen() {
  const st = useStore();
  const toast = useToast();
  const [show, setShow] = useState(false);
  const [kind, setKind] = useState<Request['kind']>('assessment');
  const [title, setTitle] = useState('');
  const [client, setClient] = useState(st.fixedClient ?? 'c1');
  const rows = st.inScope(st.requests);
  const submit = () => { if (!title.trim()) return; st.addRequest({ clientId: st.fixedClient ?? client, kind, title: title.trim() }); setShow(false); setTitle(''); toast('Request sent. An analyst will reply within one business day.'); };
  return <div className="page">
    <PageHeader title="Requests" subtitle="Ask for a new assessment, a retest or help, and follow it to completion." actions={<button className="btn btn-primary" type="button" onClick={() => setShow(true)}><Plus size={16} />New request</button>} />
    <Stats><Stat label="Waiting" value={rows.filter((r) => r.status === 'requested').length} tone="warn" /><Stat label="Approved or scheduled" value={rows.filter((r) => r.status === 'approved' || r.status === 'scheduled').length} /><Stat label="Completed" value={rows.filter((r) => r.status === 'completed').length} tone="good" /><Stat label="Total" value={rows.length} /></Stats>
    <Panel><DataTable rows={rows} empty="No requests yet." search={(r) => r.title} columns={[
      { key: 'k', header: 'Type', render: (r) => human(r.kind) },
      { key: 't', header: 'Request', render: (r) => <div className="cell-main"><b>{r.title}</b><small>{r.id} · by {r.by}</small></div> },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (r: Request) => clientName(r.clientId) }] : []),
      { key: 'a', header: 'Sent', render: (r) => ago(r.at), sort: (r) => r.at },
      { key: 's', header: 'Status', render: (r) => <Status s={r.status} /> },
      ...(st.isStaff ? [{ key: 'x', header: '', render: (r: Request) => r.status === 'requested' ? <span className="row-actions"><button type="button" className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); st.setRequestStatus(r.id, 'approved'); toast(`${r.id} approved`); }}>Approve</button><button type="button" className="btn btn-sm btn-ghost" onClick={(e) => { e.stopPropagation(); st.setRequestStatus(r.id, 'declined'); }}>Decline</button></span> : r.status === 'approved' ? <button type="button" className="btn btn-sm btn-secondary" onClick={() => st.setRequestStatus(r.id, 'scheduled')}>Schedule</button> : null }] : []),
    ]} /></Panel>
    <Modal open={show} onClose={() => setShow(false)} title="New request" footer={<><button className="btn btn-ghost" type="button" onClick={() => setShow(false)}>Cancel</button><button className="btn btn-primary" type="button" onClick={submit} disabled={!title.trim()}>Send request</button></>}>
      <Field label="Type"><select value={kind} onChange={(e) => setKind(e.target.value as Request['kind'])}><option value="assessment">New assessment</option><option value="retest">Retest</option><option value="support">Support</option></select></Field>
      {!st.fixedClient && <Field label="Client"><select value={client} onChange={(e) => setClient(e.target.value)}>{CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
      <Field label="What do you need?"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example: API assessment for the new loyalty API" /></Field>
    </Modal>
  </div>;
}

export function ClientsScreen() {
  const st = useStore();
  const [open, setOpen] = useState<(typeof CLIENTS)[number] | null>(null);
  return <div className="page">
    <PageHeader title="Client management" subtitle="Isolated workspaces, data regions and assigned analysts." />
    <Stats><Stat label="Clients" value={CLIENTS.length} /><Stat label="Active" value={CLIENTS.filter((c) => c.status === 'active').length} tone="good" /><Stat label="Data regions" value={new Set(CLIENTS.map((c) => c.region)).size} /><Stat label="Enterprise plans" value={CLIENTS.filter((c) => c.plan === 'Enterprise').length} /></Stats>
    <Panel><DataTable rows={CLIENTS} onRow={setOpen} search={(c) => `${c.name} ${c.industry}`} columns={[
      { key: 'n', header: 'Client', render: (c) => <div className="cell-main"><b>{c.name}</b><small>{c.industry}</small></div>, sort: (c) => c.name },
      { key: 'p', header: 'Plan', render: (c) => c.plan }, { key: 'r', header: 'Data region', render: (c) => c.region },
      { key: 'a', header: 'Analyst', render: (c) => c.analyst },
      { key: 'f', header: 'Open findings', render: (c) => st.findings.filter((f) => f.clientId === c.id && OPEN_STATUSES.includes(f.status)).length, sort: (c) => st.findings.filter((f) => f.clientId === c.id && OPEN_STATUSES.includes(f.status)).length },
      { key: 's', header: 'Status', render: (c) => <Status s={st.killClients.includes(c.id) ? 'expired' : c.status} label={st.killClients.includes(c.id) ? 'Testing stopped' : undefined} /> },
    ]} /></Panel>
    {open && <Drawer open onClose={() => setOpen(null)} title={open.name} subtitle={<span className="muted small">{open.industry} · customer since {fmtDate(open.since)}</span>}
      footer={<button className="btn btn-primary" type="button" onClick={() => { st.setScope(open.id); setOpen(null); }}>Switch to this client</button>}>
      <KV rows={[['Plan', open.plan], ['Billing currency', open.currency], ['Data region', open.region], ['Contact', open.contact], ['Assigned analyst', open.analyst], ['Assets', st.assets.filter((a) => a.clientId === open.id).length], ['Signed scope', SCOPES.find((s) => s.clientId === open.id)?.id ?? '—']]} />
    </Drawer>}
  </div>;
}

export function ProjectsScreen() {
  const st = useStore();
  const rows = st.inScope(ENGAGEMENTS);
  const [open, setOpen] = useState<(typeof ENGAGEMENTS)[number] | null>(null);
  const scope = open && SCOPES.find((s) => s.id === open.scopeId);
  return <div className="page">
    <PageHeader title="Projects and engagements" subtitle="Every assessment from scope to sign-off." />
    <Stats><Stat label="Active" value={rows.filter((e) => e.status === 'active').length} /><Stat label="In reporting" value={rows.filter((e) => e.status === 'reporting').length} /><Stat label="Planning" value={rows.filter((e) => e.status === 'planning').length} /><Stat label="Closed" value={rows.filter((e) => e.status === 'closed').length} tone="good" /></Stats>
    <Panel><DataTable rows={rows} onRow={setOpen} columns={[
      { key: 't', header: 'Engagement', render: (e) => <div className="cell-main"><b>{e.title}</b><small>{e.id} · {e.type}</small></div> },
      { key: 'd', header: 'Dates', render: (e) => `${fmtDate(e.start)} – ${fmtDate(e.end)}` },
      { key: 'tm', header: 'Team', render: (e) => e.team.join(', ') },
      { key: 'p', header: 'Progress', render: (e) => <span className="prog-cell"><Progress value={e.progress} />{e.progress}%</span>, sort: (e) => e.progress },
      { key: 's', header: 'Status', render: (e) => <Status s={e.status} /> },
    ]} /></Panel>
    {open && scope && <Drawer open onClose={() => setOpen(null)} title={open.title} subtitle={<Status s={open.status} />}>
      <KV rows={[['Type', open.type], ['Window', scope.window], ['Allowed tests', scope.profiles.join(', ')], ['Emergency contact', scope.emergency], ['Scope', `${scope.id} · ${scope.assetIds.length} assets`], ['Signed by', `${scope.signedBy} on ${fmtDate(scope.signedAt)}`], ['Scope seal (SHA-256)', <code className="hash">{scope.sha256}</code>]]} />
      <div className="note info"><Inbox size={16} />Testing runs only on the assets and in the window this signed scope lists.</div>
    </Drawer>}
  </div>;
}
