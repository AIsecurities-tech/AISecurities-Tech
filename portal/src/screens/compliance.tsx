import { Award, FileText, Printer, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CLIENTS, CONTROLS, EVIDENCE, FRAMEWORKS } from '../data/seed';
import { sha256 } from '../data/sha256';
import { assetName, clientName, OPEN_STATUSES, useStore } from '../data/store';
import type { Finding, Report, Severity } from '../data/types';
import { Bars, Chip, DataTable, Donut, Field, fmtDate, human, KV, Modal, PageHeader, Panel, Score, Sev, SEV_COLORS, Stat, Stats, Status, useToast } from '../ui/ui';
import { SEV_ORDER } from './findings';

function controlStatus(findings: Finding[], modules: string[]) {
  const open = findings.filter((f) => modules.includes(f.module) && OPEN_STATUSES.includes(f.status));
  return open.some((f) => SEV_ORDER[f.severity] >= 3) ? 'fail' : open.length ? 'warn' : 'pass';
}

export function ComplianceScreen() {
  const st = useStore();
  const [fw, setFw] = useState('ISO/IEC 27001');
  const findings = st.inScope(st.findings);
  const controls = CONTROLS.filter((c) => c.framework === fw).map((c) => ({ ...c, status: controlStatus(findings, c.modules), open: findings.filter((f) => c.modules.includes(f.module) && OPEN_STATUSES.includes(f.status)).length }));
  const score = (frame: string) => { const cs = CONTROLS.filter((c) => c.framework === frame); return Math.round((cs.filter((c) => controlStatus(findings, c.modules) === 'pass').length + cs.filter((c) => controlStatus(findings, c.modules) === 'warn').length * 0.5) / Math.max(1, cs.length) * 100); };
  return <div className="page">
    <PageHeader title="Compliance and governance" subtitle="Your security results mapped to the frameworks you answer to. Mapping gives evidence; your auditor decides on compliance." />
    <Panel title="Frameworks"><Bars unit="%" max={100} rows={FRAMEWORKS.map((f) => ({ label: f, value: score(f), tone: score(f) >= 75 ? 'good' : score(f) >= 50 ? 'warn' : 'bad' }))} /></Panel>
    <Panel title="Controls" actions={<select value={fw} onChange={(e) => setFw(e.target.value)} aria-label="Framework">{FRAMEWORKS.map((f) => <option key={f}>{f}</option>)}</select>}>
      <DataTable rows={controls} columns={[
        { key: 'r', header: 'Control', render: (c) => <div className="cell-main"><b>{c.ref}</b><small>{c.title}</small></div> },
        { key: 'm', header: 'Evidence from', render: (c) => c.modules.map(human).join(', ') },
        { key: 'o', header: 'Open findings', render: (c) => c.open, sort: (c) => c.open },
        { key: 's', header: 'Status', render: (c) => <Status s={c.status} label={c.status === 'pass' ? 'Met' : c.status === 'warn' ? 'Partly met' : 'Gap'} /> },
      ]} />
    </Panel>
  </div>;
}

export function EvidenceScreen() {
  const st = useStore();
  const toast = useToast();
  const rows = st.inScope(EVIDENCE);
  return <div className="page">
    <PageHeader title="Evidence repository" subtitle="Every document and test record with an integrity hash, ready for your auditor." actions={<button className="btn btn-primary" type="button" onClick={() => toast('Upload works once file storage is connected. In this demo, evidence is listed only.')}><Upload size={16} />Upload evidence</button>} />
    <Stats><Stat label="Files" value={rows.length} /><Stat label="Linked to controls" value={rows.filter((e) => e.control).length} tone="good" /><Stat label="Signed scopes" value={rows.filter((e) => e.kind === 'Scope').length} /><Stat label="Integrity" value="SHA-256" hint="every file" /></Stats>
    <Panel><DataTable rows={rows} search={(e) => `${e.name} ${e.kind}`} columns={[
      { key: 'n', header: 'File', render: (e) => <div className="cell-main"><b>{e.name}</b><small>{e.kind} · {e.size}</small></div> },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (e: (typeof rows)[number]) => clientName(e.clientId) }] : []),
      { key: 'ct', header: 'Control', render: (e) => e.control ?? '—' }, { key: 'b', header: 'Added', render: (e) => `${e.addedBy}, ${fmtDate(e.at)}` },
      { key: 'h', header: 'SHA-256', render: (e) => <code className="hash" title={e.sha256}>{e.sha256.slice(0, 16)}…</code> },
    ]} /></Panel>
  </div>;
}

const KIND_LABEL: Record<Report['kind'], string> = { executive: 'Executive summary', technical: 'Technical report', compliance: 'Compliance report', retest: 'Retest and closure', cloud: 'Cloud posture report', ai: 'AI security report' };
export function ReportsScreen() {
  const st = useStore();
  const toast = useToast();
  const rows = st.inScope(st.reports);
  const [gen, setGen] = useState(false);
  const [kind, setKind] = useState<Report['kind']>('technical');
  const [client, setClient] = useState(st.fixedClient ?? (st.scope === 'all' ? 'c1' : st.scope));
  const [fw, setFw] = useState('ISO/IEC 27001');
  const create = () => { const r = st.generateReport(client, kind, `${KIND_LABEL[kind]}, ${new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}`, kind === 'compliance' ? fw : undefined); setGen(false); toast(`Draft ${r.id} created from ${r.findingIds.length} findings.`); };
  return <div className="page">
    <PageHeader title="Reports and certificates" subtitle="Executive, technical, compliance, cloud, AI and retest reports, sealed with SHA-256." actions={st.isStaff ? <button className="btn btn-primary" type="button" onClick={() => setGen(true)}><FileText size={16} />Generate report</button> : undefined} />
    <Stats><Stat label="Published" value={rows.filter((r) => r.status === 'published').length} tone="good" /><Stat label="Drafts" value={rows.filter((r) => r.status === 'draft').length} /><Stat label="Certificates" value={st.inScope(CLIENTS.map((c) => ({ ...c, clientId: c.id }))).length} hint="one per client" /><Stat label="Report types" value={Object.keys(KIND_LABEL).length} /></Stats>
    <Panel><DataTable rows={rows.filter((r) => st.isStaff || r.status === 'published')} initialSort={{ key: 'd', dir: -1 }} columns={[
      { key: 't', header: 'Report', render: (r) => <div className="cell-main"><Link to={`/app/reports/${r.id}`}><b>{r.title}</b></Link><small>{r.id} · {KIND_LABEL[r.kind]}{r.framework ? ` · ${r.framework}` : ''}</small></div> },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (r: Report) => clientName(r.clientId) }] : []),
      { key: 'd', header: 'Date', render: (r) => fmtDate(r.publishedAt ?? r.createdAt), sort: (r) => r.publishedAt ?? r.createdAt },
      { key: 's', header: 'Score', render: (r) => <Score v={r.score} /> }, { key: 'st', header: 'Status', render: (r) => <Status s={r.status} /> },
      { key: 'x', header: '', render: (r) => <span className="row-actions"><Link className="btn btn-sm btn-secondary" to={`/app/reports/${r.id}`}>Open</Link>{st.isStaff && r.status === 'draft' && <button type="button" className="btn btn-sm btn-primary" onClick={() => { st.publishReport(r.id); toast(`${r.id} published to the client.`); }}>Publish</button>}</span> },
    ]} /></Panel>
    <Modal open={gen} onClose={() => setGen(false)} title="Generate a report" footer={<><button className="btn btn-ghost" type="button" onClick={() => setGen(false)}>Cancel</button><button className="btn btn-primary" type="button" onClick={create}>Create draft</button></>}>
      <Field label="Report type"><select value={kind} onChange={(e) => setKind(e.target.value as Report['kind'])}>{Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
      {!st.fixedClient && <Field label="Client"><select value={client} onChange={(e) => setClient(e.target.value)}>{CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
      {kind === 'compliance' && <Field label="Framework"><select value={fw} onChange={(e) => setFw(e.target.value)}>{FRAMEWORKS.map((f) => <option key={f}>{f}</option>)}</select></Field>}
      <p className="hint">The draft is a snapshot of the current findings. A lead reviews and publishes it; publishing seals it with SHA-256.</p>
    </Modal>
  </div>;
}

/** Printable report: Save as PDF from the browser's print dialog. */
export function ReportView() {
  const { reportId = '' } = useParams();
  const st = useStore();
  const r = st.reports.find((x) => x.id === reportId);
  const findings = useMemo(() => (r ? st.findings.filter((f) => r.findingIds.includes(f.id)) : []), [r, st.findings]);
  if (!r || (st.fixedClient && r.clientId !== st.fixedClient)) return <div className="page"><Panel><p>Report not found.</p><Link to="/app/reports">Back to reports</Link></Panel></div>;
  const c = CLIENTS.find((x) => x.id === r.clientId)!;
  const open = findings.filter((f) => OPEN_STATUSES.includes(f.status));
  const sev = (['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => ({ name: human(s), value: open.filter((f) => f.severity === s).length, color: SEV_COLORS[s] }));
  const top = [...open].sort((a, b) => b.risk - a.risk).slice(0, 3);
  const verifyHash = sha256(`${r.sha256}|certificate|${c.name}`);
  return <div className="page report">
    <div className="report-tools no-print"><Link to="/app/reports" className="btn btn-ghost">Back to reports</Link><button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={16} />Print or save as PDF</button></div>
    <article className="sheet">
      <header className="sheet-cover"><div><p className="eyebrow">{KIND_LABEL[r.kind]}{r.framework ? ` · ${r.framework}` : ''}</p><h1>{r.title}</h1><p className="muted">{c.name} · prepared by {r.author} · {fmtDate(r.publishedAt ?? r.createdAt)}</p></div><Status s={r.status} /></header>
      {r.status === 'draft' && <div className="note warn">Draft: not yet reviewed and published by a security lead.</div>}
      <section><h2>Executive summary</h2>
        <div className="sum-row"><div className="sum-score"><Score v={r.score} /><small>Security score</small></div>
          <p>We assessed {new Set(findings.map((f) => f.assetId)).size} assets for {c.name}. {open.length} findings remain open, {open.filter((f) => SEV_ORDER[f.severity] >= 3).length} of them critical or high. {findings.filter((f) => f.status === 'fixed').length} were fixed and verified by retest. {open.length ? `The ${top.length === 1 ? 'issue' : `${top.length} issues`} below make up most of the current risk; fixing them first gives the largest improvement.` : 'Every finding in this report is closed and was confirmed by a retest.'}</p></div>
        <ol className="top3">{top.map((f) => <li key={f.id}><Sev s={f.severity} /><b>{f.plainTitle}</b><span className="muted">{f.fix}</span></li>)}</ol>
      </section>
      <section className="grid-2"><div><h2>Open findings by severity</h2><Donut parts={sev} label="Open findings" /></div><div><h2>Scope and method</h2><KV rows={[['Assets in scope', new Set(findings.map((f) => f.assetId)).size], ['Method', 'Automated scanning plus manual analyst review'], ['Standards', 'OWASP WSTG, OWASP API Top 10, CIS Benchmarks, NIST SP 800-115'], ['Safety', 'Ownership proof, signed scope, testing window, kill switch']]} /></div></section>
      <section><h2>Findings</h2>
        <table className="table print-table"><thead><tr><th>ID</th><th>Severity</th><th>Finding</th><th>Asset</th><th>Risk</th><th>Status</th></tr></thead>
          <tbody>{[...findings].sort((a, b) => b.risk - a.risk).map((f) => <tr key={f.id}><td>{f.id}</td><td><Sev s={f.severity} /></td><td><b>{f.plainTitle}</b><br /><small className="muted">{f.title} · {f.cwe}{f.cve ? ` · ${f.cve}` : ''}</small></td><td>{assetName(st.assets, f.assetId)}</td><td>{f.risk}</td><td>{human(f.status)}</td></tr>)}</tbody></table>
      </section>
      {r.kind !== 'executive' && <section><h2>{open.length ? 'Detail and fix steps' : 'What was fixed'}</h2>{[...(open.length ? open : findings)].sort((a, b) => b.risk - a.risk).slice(0, 6).map((f) => <div key={f.id} className="detail"><h3><Sev s={f.severity} /> {f.id}: {f.plainTitle}</h3><KV rows={[['What', f.what], ['Impact', f.could], [open.length ? 'Fix' : 'Fix applied', f.fix], ['Evidence', <code>{f.evidence}</code>], ...(open.length ? [] : [['Retest', `${human(f.status)}, verified by retest`] as [string, string]])]} /></div>)}{!findings.length && <p className="muted">No findings were included in this report.</p>}</section>}
      <footer className="sheet-foot">
        <div><b>Integrity</b><small>Report seal (SHA-256)</small><code className="hash">{r.sha256}</code></div>
        {r.status === 'published' && <div className="cert"><Award size={28} /><div><b>Certificate of security testing</b><small>{c.name} · valid 12 months from {fmtDate(r.publishedAt!)}</small><small>Verification code (public verification page coming)</small><code className="hash">{verifyHash.slice(0, 32)}</code></div></div>}
      </footer>
    </article>
    <Chip>Demo data</Chip>
  </div>;
}
