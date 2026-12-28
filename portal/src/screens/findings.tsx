import { Bot, CheckCircle2, MessageSquare, RefreshCw, ShieldAlert, Siren } from 'lucide-react';
import { useState } from 'react';
import { CVES, INCIDENTS } from '../data/seed';
import { assetName, clientName, OPEN_STATUSES, useStore } from '../data/store';
import type { Finding, FindingStatus, Module, Severity } from '../data/types';
import { ago, Chip, DataTable, Drawer, Empty, fmtDate, fmtDateTime, human, KV, PageHeader, Panel, Risk, Sev, Stat, Stats, Status, Tabs, useToast, type Column } from '../ui/ui';

export const SEV_ORDER: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };
const NEXT: Partial<Record<FindingStatus, { to: FindingStatus; label: string; staff?: boolean }[]>> = {
  draft: [{ to: 'open', label: 'Publish to client', staff: true }, { to: 'false_positive', label: 'Mark false positive', staff: true }],
  open: [{ to: 'in_remediation', label: 'Start fixing' }, { to: 'false_positive', label: 'Mark false positive', staff: true }],
  in_remediation: [{ to: 'fix_submitted', label: 'Submit fix' }],
  fix_submitted: [{ to: 'retest_requested', label: 'Request retest' }],
  retest_requested: [{ to: 'fixed', label: 'Retest passed: close', staff: true }, { to: 'open', label: 'Retest failed: reopen', staff: true }],
  risk_accepted: [{ to: 'open', label: 'Revoke acceptance' }],
};
const overdue = (f: Finding) => OPEN_STATUSES.includes(f.status) && new Date(f.due).getTime() < Date.now();

/** Visible findings for the current scope; clients never see drafts. */
export function useFindings(module?: Module) {
  const st = useStore();
  return st.inScope(st.findings).filter((f) => (!module || f.module === module) && (st.isStaff || f.status !== 'draft'));
}

export function FindingDrawer({ finding, onClose }: { finding: Finding | null; onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<'plain' | 'tech' | 'ai' | 'talk'>('plain');
  const [comment, setComment] = useState('');
  const f = finding ? st.findings.find((x) => x.id === finding.id) ?? finding : null;
  if (!f) return null;
  const actions = (NEXT[f.status] ?? []).filter((a) => !a.staff || st.isStaff);
  const move = (to: FindingStatus) => {
    const patch: Partial<Finding> = { status: to };
    if (to === 'in_remediation' && !f.owner) patch.owner = st.isStaff ? 'Client team' : st.actor;
    if (to === 'open') patch.acceptance = undefined;
    st.updateFinding(f.id, patch, `finding.${to}`);
    toast(`${f.id}: ${human(to)}`);
  };
  const accept = () => { st.updateFinding(f.id, { status: 'risk_accepted', acceptance: { reason: 'Accepted with a compensating control (demo).', by: st.actor, until: new Date(Date.now() + 90 * 86400000).toISOString() } }, 'finding.risk_accepted'); toast('Risk accepted for 90 days. It comes back for review on expiry.'); };
  return (
    <Drawer open onClose={onClose} title={f.plainTitle} subtitle={<><Sev s={f.severity} /> <Status s={f.status} /> <span className="muted small">{f.id} · {assetName(st.assets, f.assetId)}</span></>}
      footer={<div className="row-actions">
        {actions.map((a) => <button key={a.to} type="button" className={`btn ${a.to === 'fixed' || a.to === 'open' && f.status === 'draft' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => move(a.to)}>{a.label}</button>)}
        {OPEN_STATUSES.includes(f.status) && f.status !== 'retest_requested' && <button type="button" className="btn btn-secondary" onClick={() => { st.updateFinding(f.id, { status: 'retest_requested' }, 'finding.retest_requested'); st.addRequest({ clientId: f.clientId, kind: 'retest', title: `Retest ${f.title}`, findingId: f.id }); toast('Retest requested. It runs in your next signed window.'); }}><RefreshCw size={15} />Request retest</button>}
        {(f.status === 'open' || f.status === 'in_remediation') && <button type="button" className="btn btn-ghost" onClick={accept}>Accept risk</button>}
      </div>}>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'plain', label: 'Overview' }, { id: 'tech', label: 'Technical details' }, { id: 'ai', label: 'AI analysis' }, { id: 'talk', label: 'Discussion', count: f.comments.length }]} />
      {tab === 'plain' && <div className="stack">
        <div className="risk-row"><Risk v={f.risk} /><div><b>Risk score {f.risk}/100</b><small className="muted">Severity, exploit likelihood, known exploitation and how important the asset is.</small></div></div>
        {[['What is the issue?', f.what], ['Why does it matter?', f.why], ['What could happen?', f.could], ['What should be fixed?', f.fix]].map(([k, v]) => <div className="qa" key={k}><b>{k}</b><p>{v}</p></div>)}
        <KV rows={[['Fix by', <span className={overdue(f) ? 't-bad' : ''}>{fmtDate(f.due)}{overdue(f) ? ' · overdue' : ''}</span>], ['Owner', f.owner ?? 'Not assigned'], ['First seen', fmtDate(f.firstSeen)], ['Client', clientName(f.clientId)]]} />
        {f.acceptance && <div className="note warn">Risk accepted by {f.acceptance.by}: {f.acceptance.reason} Review on {fmtDate(f.acceptance.until)}.</div>}
      </div>}
      {tab === 'tech' && <div className="stack">
        <KV rows={[['Title', f.title], ['CVSS', f.cvss.toFixed(1)], ['EPSS', `${Math.round(f.epss * 100)}%`], ['CISA KEV', f.kev ? 'Yes, known exploited' : 'No'], ['Weakness', f.cwe], ...(f.owasp ? [['OWASP', f.owasp] as [string, string]] : []), ...(f.cve ? [['CVE', f.cve] as [string, string]] : []), ...(f.cis ? [['Benchmark', f.cis] as [string, string]] : []), ['Module', human(f.module)]]} />
        <div><b className="small">Evidence (redacted)</b><pre className="code">{f.evidence}</pre></div>
      </div>}
      {tab === 'ai' && f.ai && <div className="stack">
        <div className={`note ${f.ai.verified ? 'good' : 'info'}`}><Bot size={16} />{f.ai.verified ? 'AI draft verified by an analyst.' : 'AI draft, waiting for an analyst to verify it.'}</div>
        <div className="qa"><b>Summary</b><p>{f.ai.summary}</p></div>
        <div className="qa"><b>Likely root cause</b><p>{f.ai.rootCause}</p></div>
        <div className="qa"><b>Suggested steps</b><ol className="steps-list">{f.ai.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
        {st.isStaff && !f.ai.verified && <button type="button" className="btn btn-primary" onClick={() => { st.updateFinding(f.id, { ai: { ...f.ai!, verified: true } }, 'ai.summary.verified'); toast('AI draft verified.'); }}><CheckCircle2 size={16} />Verify AI draft</button>}
      </div>}
      {tab === 'talk' && <div className="stack">
        {f.comments.length === 0 && <p className="muted">No comments yet.</p>}
        <ul className="thread">{f.comments.map((c) => <li key={c.id} className={c.kind}><b>{c.author}</b><small>{fmtDateTime(c.at)}</small><p>{c.body}</p></li>)}</ul>
        <form className="comment-form" onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; st.addComment(f.id, comment.trim()); setComment(''); }}>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Ask the analyst or add context" rows={3} aria-label="Comment" />
          <button className="btn btn-primary" type="submit"><MessageSquare size={15} />Comment</button>
        </form>
      </div>}
    </Drawer>
  );
}

export function FindingsTable({ rows, showClient }: { rows: Finding[]; showClient?: boolean }) {
  const st = useStore();
  const [open, setOpen] = useState<Finding | null>(null);
  const cols: Column<Finding>[] = [
    { key: 'sev', header: 'Severity', render: (f) => <Sev s={f.severity} />, sort: (f) => SEV_ORDER[f.severity] },
    { key: 'title', header: 'Finding', render: (f) => <div className="cell-main"><b>{f.plainTitle}</b><small>{f.id} · {assetName(st.assets, f.assetId)}</small></div>, sort: (f) => f.title },
    ...(showClient ? [{ key: 'client', header: 'Client', render: (f: Finding) => clientName(f.clientId), sort: (f: Finding) => clientName(f.clientId) }] : []),
    { key: 'risk', header: 'Risk', render: (f) => <Risk v={f.risk} />, sort: (f) => f.risk },
    { key: 'status', header: 'Status', render: (f) => <Status s={f.status} />, sort: (f) => f.status },
    { key: 'due', header: 'Fix by', render: (f) => <span className={overdue(f) ? 't-bad' : ''}>{fmtDate(f.due)}</span>, sort: (f) => f.due },
  ];
  return (<>
    <DataTable rows={rows} columns={cols} onRow={setOpen} initialSort={{ key: 'risk', dir: -1 }} search={(f) => `${f.title} ${f.plainTitle} ${f.id} ${f.cwe} ${f.cve ?? ''}`}
      filters={[
        { key: 'sev', label: 'Severity', options: (['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => ({ value: s, label: human(s) })), get: (f) => f.severity },
        { key: 'status', label: 'Status', options: ['draft', 'open', 'in_remediation', 'fix_submitted', 'retest_requested', 'fixed', 'risk_accepted', 'false_positive'].map((s) => ({ value: s, label: human(s) })), get: (f) => f.status },
      ]} empty="No findings match. Good news, or try another filter." />
    <FindingDrawer finding={open} onClose={() => setOpen(null)} />
  </>);
}

/** Stats strip used at the top of module screens. */
export function FindingStats({ rows }: { rows: Finding[] }) {
  const open = rows.filter((f) => OPEN_STATUSES.includes(f.status));
  return <Stats>
    <Stat label="Open findings" value={open.length} hint={`${rows.length} in total`} />
    <Stat label="Critical and high" value={open.filter((f) => SEV_ORDER[f.severity] >= 3).length} tone="bad" hint="open" />
    <Stat label="Overdue" value={open.filter(overdue).length} tone={open.some(overdue) ? 'warn' : 'good'} hint="past the fix-by date" />
    <Stat label="Fixed" value={rows.filter((f) => f.status === 'fixed').length} tone="good" hint="verified by retest" />
  </Stats>;
}

export function FindingsScreen() {
  const st = useStore();
  const rows = useFindings();
  return <div className="page">
    <PageHeader title="Vulnerability management" subtitle="Every finding from every scanner and analyst, reviewed and ranked by real-world risk." />
    <FindingStats rows={rows} />
    <Panel><FindingsTable rows={rows} showClient={st.scope === 'all'} /></Panel>
  </div>;
}

export function RemediationScreen() {
  const st = useStore();
  const rows = useFindings();
  const [open, setOpen] = useState<Finding | null>(null);
  const lanes: { s: FindingStatus; label: string }[] = [{ s: 'open', label: 'To fix' }, { s: 'in_remediation', label: 'Fixing' }, { s: 'fix_submitted', label: 'Fix submitted' }, { s: 'retest_requested', label: 'Retest' }, { s: 'fixed', label: 'Closed' }];
  const open0 = rows.filter((f) => OPEN_STATUSES.includes(f.status));
  return <div className="page">
    <PageHeader title="Remediation" subtitle="Owners, deadlines and proof that each fix worked." />
    <Stats>
      <Stat label="In progress" value={rows.filter((f) => f.status === 'in_remediation').length} />
      <Stat label="Overdue" value={open0.filter(overdue).length} tone="warn" />
      <Stat label="Awaiting retest" value={rows.filter((f) => f.status === 'retest_requested').length} />
      <Stat label="Fixed on time" value={`${Math.round((rows.filter((f) => f.status === 'fixed').length / Math.max(1, rows.length - open0.filter(overdue).length)) * 100)}%`} tone="good" />
    </Stats>
    <div className="kanban">{lanes.map((l) => { const items = rows.filter((f) => f.status === l.s).sort((a, b) => b.risk - a.risk); return (
      <section key={l.s} className="lane" aria-label={l.label}><h3>{l.label}<span className="tab-n">{items.length}</span></h3>
        {items.slice(0, 8).map((f) => <button type="button" key={f.id} className={`kcard${overdue(f) ? ' late' : ''}`} onClick={() => setOpen(f)}><Sev s={f.severity} /><b>{f.plainTitle}</b><small>{f.owner ?? 'Unassigned'} · due {fmtDate(f.due)}</small>{st.scope === 'all' && <small className="muted">{clientName(f.clientId)}</small>}</button>)}
        {items.length > 8 && <p className="muted small">+{items.length - 8} more</p>}
        {items.length === 0 && <p className="muted small">Nothing here.</p>}
      </section>); })}</div>
    <FindingDrawer finding={open} onClose={() => setOpen(null)} />
  </div>;
}

export function ThreatIntelScreen() {
  const st = useStore();
  return <div className="page">
    <PageHeader title="Threat intelligence" subtitle="Newly exploited vulnerabilities matched to your assets (feeds: CISA KEV, NVD, EPSS)." />
    <Stats><Stat label="Tracked CVEs" value={CVES.length} /><Stat label="Known exploited" value={CVES.filter((c) => c.kev).length} tone="bad" /><Stat label="Matched to your assets" value={CVES.filter((c) => st.inScope(st.assets).some((a) => c.matchedAssets.includes(a.id))).length} tone="warn" /><Stat label="Feeds" value="3" hint="KEV · NVD · EPSS" /></Stats>
    <Panel title="Zero-day watch">
      <DataTable rows={CVES} columns={[
        { key: 'id', header: 'CVE', render: (c) => <div className="cell-main"><b>{c.id}</b><small>{c.title}</small></div> },
        { key: 'cvss', header: 'CVSS', render: (c) => c.cvss.toFixed(1), sort: (c) => c.cvss },
        { key: 'epss', header: 'EPSS', render: (c) => `${Math.round(c.epss * 100)}%`, sort: (c) => c.epss },
        { key: 'kev', header: 'KEV', render: (c) => (c.kev ? <Chip tone="bad">Exploited</Chip> : <Chip>No</Chip>) },
        { key: 'm', header: 'Your exposure', render: (c) => { const n = st.inScope(st.assets).filter((a) => c.matchedAssets.includes(a.id)).length; return n ? <Chip tone="warn">{n} asset{n > 1 ? 's' : ''}</Chip> : <Chip tone="good">Not affected</Chip>; } },
      ]} />
    </Panel>
  </div>;
}

export function SocScreen() {
  const st = useStore();
  const rows = st.inScope(INCIDENTS);
  const [open, setOpen] = useState<(typeof INCIDENTS)[number] | null>(null);
  return <div className="page">
    <PageHeader title="SOC and incidents" subtitle="Alerts and investigations, with every step recorded." />
    <Stats><Stat label="Open incidents" value={rows.filter((i) => i.status !== 'closed').length} tone="warn" /><Stat label="Investigating" value={rows.filter((i) => i.status === 'investigating').length} /><Stat label="Contained" value={rows.filter((i) => i.status === 'contained').length} /><Stat label="Closed (30 days)" value={rows.filter((i) => i.status === 'closed').length} tone="good" /></Stats>
    <Panel>{rows.length === 0 ? <Empty icon={Siren} title="No incidents" text="Nothing needs investigating right now." /> :
      <DataTable rows={rows} onRow={setOpen} columns={[
        { key: 's', header: 'Severity', render: (i) => <Sev s={i.severity} /> },
        { key: 't', header: 'Incident', render: (i) => <div className="cell-main"><b>{i.title}</b><small>{i.id} · {i.tactic}</small></div> },
        { key: 'c', header: 'Client', render: (i) => clientName(i.clientId) },
        { key: 'st', header: 'Status', render: (i) => <Status s={i.status} /> },
        { key: 'o', header: 'Opened', render: (i) => ago(i.opened) },
      ]} />}</Panel>
    {open && <Drawer open onClose={() => setOpen(null)} title={open.title} subtitle={<><Sev s={open.severity} /> <Status s={open.status} /> <span className="muted small">{open.tactic}</span></>}>
      <ol className="timeline">{open.timeline.map((t) => <li key={t.at}><small>{fmtDateTime(t.at)}</small><p>{t.text}</p></li>)}</ol>
      <div className="note info"><ShieldAlert size={16} />Containment actions are suggested by the platform and always approved by an analyst.</div>
    </Drawer>}
  </div>;
}
