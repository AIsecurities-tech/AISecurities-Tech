import { Copy, Fingerprint, Plus, Radar, Route } from 'lucide-react';
import { useState } from 'react';
import { ATTACK_PATHS, DOMAIN_CHECKS, SUBDOMAINS } from '../data/seed';
import { clientName, useStore } from '../data/store';
import type { Asset } from '../data/types';
import { Chip, DataTable, Drawer, Empty, Field, fmtDate, human, KV, Modal, PageHeader, Panel, Risk, Stat, Stats, Status, useToast } from '../ui/ui';
import { FindingStats, FindingsTable, useFindings } from './findings';

const TYPE_LABEL: Record<Asset['type'], string> = { domain: 'Domain', url: 'URL', api: 'API', ip_range: 'IP range', cloud_account: 'Cloud account', repository: 'Repository', image: 'Container image', server: 'Server', ai_app: 'AI application' };
const token = (a: Asset) => `aisecurities-verify=${a.id.toLowerCase()}7f3a9c2e`;

export function AssetsScreen() {
  const st = useStore();
  const toast = useToast();
  const rows = st.inScope(st.assets);
  const [open, setOpen] = useState<Asset | null>(null);
  const [add, setAdd] = useState(false);
  const [form, setForm] = useState({ type: 'domain' as Asset['type'], target: '', criticality: 'medium' as Asset['criticality'], environment: 'production' as Asset['environment'] });
  const current = open ? st.assets.find((a) => a.id === open.id) ?? open : null;
  const save = () => {
    if (!form.target.trim()) return;
    const a = st.addAsset({ clientId: st.fixedClient ?? (st.scope === 'all' ? 'c1' : st.scope), ...form, target: form.target.trim(), owner: st.actor, method: form.type === 'cloud_account' ? 'cloud_role' : form.type === 'repository' || form.type === 'image' ? 'repo' : 'dns', tags: [] });
    setAdd(false); setForm({ ...form, target: '' }); setOpen(a); toast('Asset added. Prove ownership to start testing it.');
  };
  return <div className="page">
    <PageHeader title="Asset inventory" subtitle="Every domain, URL, API, IP range, cloud account and repository, with owner and importance." actions={<button className="btn btn-primary" type="button" onClick={() => setAdd(true)}><Plus size={16} />Add asset</button>} />
    <Stats>
      <Stat label="Assets" value={rows.length} />
      <Stat label="Verified or approved" value={rows.filter((a) => a.state !== 'pending').length} tone="good" />
      <Stat label="Waiting for ownership proof" value={rows.filter((a) => a.state === 'pending').length} tone="warn" />
      <Stat label="High criticality" value={rows.filter((a) => a.criticality === 'high').length} />
    </Stats>
    <Panel><DataTable rows={rows} onRow={setOpen} search={(a) => `${a.target} ${a.owner} ${a.tags.join(' ')}`} filters={[
      { key: 't', label: 'Type', options: Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label })), get: (a) => a.type },
      { key: 's', label: 'Ownership', options: ['pending', 'verified', 'approved'].map((s) => ({ value: s, label: human(s) })), get: (a) => a.state },
    ]} columns={[
      { key: 'a', header: 'Asset', render: (a) => <div className="cell-main"><b>{a.target}</b><small>{a.id} · {TYPE_LABEL[a.type]}</small></div>, sort: (a) => a.target },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (a: Asset) => clientName(a.clientId) }] : []),
      { key: 'e', header: 'Environment', render: (a) => human(a.environment) },
      { key: 'cr', header: 'Criticality', render: (a) => <Chip tone={a.criticality === 'high' ? 'bad' : a.criticality === 'medium' ? 'warn' : 'muted'}>{human(a.criticality)}</Chip>, sort: (a) => ({ high: 3, medium: 2, low: 1 })[a.criticality] },
      { key: 'o', header: 'Owner', render: (a) => a.owner },
      { key: 's', header: 'Ownership', render: (a) => <Status s={a.state} /> },
    ]} /></Panel>
    {current && <Drawer open onClose={() => setOpen(null)} title={current.target} subtitle={<><Status s={current.state} /> <span className="muted small">{TYPE_LABEL[current.type]} · {current.id}</span></>}
      footer={current.state === 'pending' ? <button className="btn btn-primary" type="button" onClick={() => { void st.verifyAsset(current.id).then((r) => toast(r.message, r.ok ? 'ok' : 'err')); }}><Fingerprint size={16} />{st.isStaff && st.source === 'database' ? 'Approve ownership' : 'Check verification now'}</button> : undefined}>
      <KV rows={[['Environment', human(current.environment)], ['Criticality', human(current.criticality)], ['Owner', current.owner], ['Added', fmtDate(current.addedAt)], ['Verification method', human(current.method)], ['Open findings', st.findings.filter((f) => f.assetId === current.id && !['fixed', 'false_positive'].includes(f.status)).length]]} />
      {current.state === 'pending' && <div className="stack">
        <h3>Prove you own this asset</h3>
        {current.method === 'dns' && <><p className="muted">Add this TXT record at your DNS provider, then select “Check verification now”.</p><KV rows={[['Name', <code>_aisecurities.{current.target.replace(/^https?:\/\//, '')}</code>], ['Value', <code>{token(current)}</code>]]} /></>}
        {current.method === 'file' && <><p className="muted">Upload a text file containing only the token below.</p><KV rows={[['URL', <code>{current.target}/.well-known/aisecurities-verify.txt</code>], ['Contents', <code>{token(current)}</code>]]} /></>}
        {current.method === 'cloud_role' && <p className="muted">Create the read-only role from the Cloud security page. Verification happens when the role is assumed.</p>}
        <button type="button" className="btn btn-secondary" onClick={() => { void navigator.clipboard?.writeText(token(current)); toast('Token copied'); }}><Copy size={15} />Copy token</button>
      </div>}
    </Drawer>}
    <Modal open={add} onClose={() => setAdd(false)} title="Add an asset" footer={<><button className="btn btn-ghost" type="button" onClick={() => setAdd(false)}>Cancel</button><button className="btn btn-primary" type="button" onClick={save} disabled={!form.target.trim()}>Add asset</button></>}>
      <Field label="Type"><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Asset['type'] })}>{Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
      <Field label="Target" hint="A domain, URL, CIDR range, account id or repository."><input value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} placeholder="shop.example.com" /></Field>
      <div className="form-2"><Field label="Criticality"><select value={form.criticality} onChange={(e) => setForm({ ...form, criticality: e.target.value as Asset['criticality'] })}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></Field>
        <Field label="Environment"><select value={form.environment} onChange={(e) => setForm({ ...form, environment: e.target.value as Asset['environment'] })}><option value="production">Production</option><option value="staging">Staging</option><option value="development">Development</option></select></Field></div>
    </Modal>
  </div>;
}

export function AttackSurfaceScreen() {
  const st = useStore();
  const subs = st.inScope(SUBDOMAINS);
  return <div className="page">
    <PageHeader title="Attack surface" subtitle="What you expose to the internet, discovered from certificate logs and DNS and checked on a schedule." />
    <Stats><Stat label="Subdomains" value={subs.length} /><Stat label="New this month" value={subs.filter((s) => s.isNew).length} tone="warn" hint="review and confirm" /><Stat label="Technologies" value={new Set(subs.map((s) => s.tech)).size} /><Stat label="Sources" value="2" hint="Certificate logs · DNS" /></Stats>
    <Panel title="Discovered hosts"><DataTable rows={subs} search={(s) => `${s.host} ${s.tech}`} columns={[
      { key: 'h', header: 'Host', render: (s) => <div className="cell-main"><b>{s.host}</b><small>{s.ip}</small></div>, sort: (s) => s.host },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (s: (typeof subs)[number]) => clientName(s.clientId) }] : []),
      { key: 't', header: 'Technology', render: (s) => s.tech }, { key: 'so', header: 'Found in', render: (s) => s.source },
      { key: 'f', header: 'First seen', render: (s) => fmtDate(s.firstSeen), sort: (s) => s.firstSeen },
      { key: 'n', header: '', render: (s) => (s.isNew ? <Chip tone="warn">New</Chip> : null) },
    ]} /></Panel>
  </div>;
}

export function DomainsScreen() {
  const st = useStore();
  const rows = st.inScope(DOMAIN_CHECKS);
  const domainFindings = useFindings('domain');
  return <div className="page">
    <PageHeader title="Domain and URL security" subtitle="Email spoofing protection, TLS, DNS, headers and exposed files, checked without touching your servers." />
    {rows.map((d) => {
      const groups = [...new Set(d.checks.map((c) => c[0]))];
      return <Panel key={d.clientId} title={d.domain} actions={<span className={`grade g-${d.grade}`} aria-label={`Grade ${d.grade}`}>{d.grade}</span>}>
        <div className="check-groups">{groups.map((g) => <div key={g}><h3>{g}</h3><ul className="checks">{d.checks.filter((c) => c[0] === g).map(([, name, res, detail]) => <li key={name} className={`ck-${res}`}><span className="ck-mark" aria-hidden="true" /><b>{name}</b><small>{detail}</small><span className="sr-only">{res}</span></li>)}</ul></div>)}</div>
      </Panel>;
    })}
    <Panel title="Domain findings"><FindingsTable rows={domainFindings} showClient={st.scope === 'all'} /></Panel>
  </div>;
}

export function ExposureScreen() {
  const st = useStore();
  const rows = st.inScope(ATTACK_PATHS);
  const highRisk = useFindings().filter((f) => f.risk >= 70);
  return <div className="page">
    <PageHeader title="Exposure and attack paths" subtitle="How an attacker could get from the internet to your data, and the one fix that breaks each path." />
    <Stats><Stat label="Attack paths" value={rows.length} tone="bad" /><Stat label="Highest risk" value={Math.max(0, ...rows.map((p) => p.risk))} tone="bad" /><Stat label="Choke points" value={rows.length} hint="one fix breaks each path" /><Stat label="Graph nodes" value={st.inScope(st.assets).length * 3} hint="assets, identities, data" /></Stats>
    {rows.length === 0 && <Empty icon={Route} title="No attack paths" />}
    {rows.map((p) => <Panel key={p.id} title={p.title} actions={<Risk v={p.risk} />}>
      <ol className="path">{p.steps.map((s, i) => <li key={s} className={i === p.steps.length - 1 ? 'target' : i === 0 ? 'entry' : ''}><span>{s}</span></li>)}</ol>
      <div className="note good"><Radar size={16} />Choke point: {p.choke}.</div>
    </Panel>)}
    <Panel title="High-risk findings that create paths"><FindingStats rows={highRisk} /></Panel>
  </div>;
}
