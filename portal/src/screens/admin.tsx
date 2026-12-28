import { Power, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { CLIENTS, INVOICES } from '../data/seed';
import { clientName, useStore, verifyChain } from '../data/store';
import { Chip, DataTable, Field, fmtDate, fmtDateTime, human, Modal, money, PageHeader, Panel, short, Stat, Stats, Status, Toggle, useToast } from '../ui/ui';

export function SchedulerScreen() {
  const st = useStore();
  const rows = st.inScope(st.schedules);
  return <div className="page">
    <PageHeader title="Scan scheduler" subtitle="Recurring scans that run only inside each client’s signed window. The kill switch stops all of them at once." />
    <Stats><Stat label="Schedules" value={rows.length} /><Stat label="Enabled" value={rows.filter((s) => s.enabled).length} tone="good" /><Stat label="Paused" value={rows.filter((s) => !s.enabled).length} /><Stat label="Kill switch" value={st.killGlobal ? 'On' : 'Off'} tone={st.killGlobal ? 'bad' : 'good'} /></Stats>
    <Panel><DataTable rows={rows} columns={[
      { key: 'n', header: 'Schedule', render: (s) => <div className="cell-main"><b>{s.name}</b><small>{human(s.profile)} profile</small></div> },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (s: (typeof rows)[number]) => clientName(s.clientId) }] : []),
      { key: 'ca', header: 'Cadence', render: (s) => s.cadence }, { key: 'w', header: 'Window', render: (s) => s.window },
      { key: 'nx', header: 'Next run', render: (s) => (s.enabled && !st.killGlobal ? fmtDateTime(s.nextRun) : '—'), sort: (s) => s.nextRun },
      { key: 'e', header: 'Enabled', render: (s) => <Toggle on={s.enabled} label={`Enable ${s.name}`} onChange={() => st.toggleSchedule(s.id)} /> },
    ]} /></Panel>
  </div>;
}

export function IntegrationsScreen() {
  const st = useStore();
  const toast = useToast();
  const cats = [...new Set(st.integrations.map((i) => i.category))];
  return <div className="page">
    <PageHeader title="Integrations" subtitle="Tickets, chat, SIEM, code and scanner imports. Credentials are stored in the vault." />
    <Stats><Stat label="Connected" value={st.integrations.filter((i) => i.connected).length} tone="good" /><Stat label="Available" value={st.integrations.length} /><Stat label="Categories" value={cats.length} /><Stat label="API and webhooks" value="On" hint="REST API, signed webhooks" /></Stats>
    {cats.map((c) => <Panel key={c} title={c}><div className="int-grid">{st.integrations.filter((i) => i.category === c).map((i) => (
      <article key={i.id} className="int-card"><div><b>{i.name}</b><small>{i.detail}</small></div>
        {st.isStaff || st.fixedClient ? <button type="button" className={`btn btn-sm ${i.connected ? 'btn-ghost' : 'btn-primary'}`} onClick={() => { st.toggleIntegration(i.id); toast(i.connected ? `${i.name} disconnected` : `${i.name} connected`); }}>{i.connected ? 'Disconnect' : 'Connect'}</button> : null}
        {i.connected && <Chip tone="good">Connected</Chip>}</article>
    ))}</div></Panel>)}
  </div>;
}

export function BillingScreen() {
  const st = useStore();
  const rows = st.inScope(INVOICES);
  const clients = st.scope === 'all' ? CLIENTS : CLIENTS.filter((c) => c.id === st.scope);
  return <div className="page">
    <PageHeader title="Service catalogue and billing" subtitle="Plans, subscriptions and invoices in INR or USD. No free plan and no free trial." />
    <Stats><Stat label="Active subscriptions" value={clients.length} /><Stat label="Invoices due" value={rows.filter((i) => i.status !== 'paid').length} tone="warn" /><Stat label="Overdue" value={rows.filter((i) => i.status === 'overdue').length} tone="bad" /><Stat label="Plans" value="4" hint="₹1,999 to ₹11,999 a month" /></Stats>
    <Panel title="Subscriptions"><DataTable rows={clients} columns={[
      { key: 'c', header: 'Client', render: (c) => <b>{c.name}</b> }, { key: 'p', header: 'Plan', render: (c) => c.plan }, { key: 'cur', header: 'Currency', render: (c) => c.currency },
      { key: 'm', header: 'Monthly', render: (c) => money(INVOICES.find((i) => i.clientId === c.id)!.amount, c.currency) }, { key: 's', header: 'Customer since', render: (c) => fmtDate(c.since) },
    ]} /></Panel>
    <Panel title="Invoices"><DataTable rows={rows} columns={[
      { key: 'i', header: 'Invoice', render: (i) => <code>{i.id}</code> }, ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (i: (typeof rows)[number]) => clientName(i.clientId) }] : []),
      { key: 'p', header: 'Period', render: (i) => i.period }, { key: 'a', header: 'Amount (excl. tax)', render: (i) => money(i.amount, i.currency) }, { key: 's', header: 'Status', render: (i) => <Status s={i.status} /> },
    ]} /></Panel>
  </div>;
}

export function UsersScreen() {
  const st = useStore();
  const toast = useToast();
  const rows = st.users.filter((u) => (st.scope === 'all' ? true : u.clientId === st.scope || (!u.clientId && st.isStaff)));
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ name: '', email: '', role: st.isStaff ? 'Security analyst' : 'Client viewer' });
  const roles = st.isStaff ? ['Platform administrator', 'Security lead', 'Security analyst', 'Auditor', 'Client administrator', 'Client viewer'] : ['Client administrator', 'Client viewer'];
  const invite = () => { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email) || !f.name.trim()) return; void st.inviteUser(f.name.trim(), f.email.trim(), f.role, f.role.startsWith('Client') ? (st.fixedClient ?? (st.scope === 'all' ? 'c1' : st.scope)) : undefined).then((r) => { toast(r.message, r.ok ? 'ok' : 'err'); if (r.ok) { setShow(false); setF({ ...f, name: '', email: '' }); } }); };
  const canInvite = st.isStaff || st.fixedClient;
  return <div className="page">
    <PageHeader title="Users and roles" subtitle="Invite people and choose what each person can do. MFA is required for staff and administrators." actions={canInvite ? <button type="button" className="btn btn-primary" onClick={() => setShow(true)}><UserPlus size={16} />Invite user</button> : undefined} />
    <Stats><Stat label="Users" value={rows.length} /><Stat label="MFA on" value={rows.filter((u) => u.mfa).length} tone="good" /><Stat label="Without MFA" value={rows.filter((u) => !u.mfa).length} tone="warn" /><Stat label="Invited" value={rows.filter((u) => u.status === 'invited').length} /></Stats>
    <Panel><DataTable rows={rows} search={(u) => `${u.name} ${u.email} ${u.role}`} columns={[
      { key: 'n', header: 'User', render: (u) => <div className="cell-main"><b>{u.name}</b><small>{u.email}</small></div>, sort: (u) => u.name },
      { key: 'r', header: 'Role', render: (u) => u.role }, { key: 'c', header: 'Organisation', render: (u) => (u.clientId ? clientName(u.clientId) : 'AISecurities-Tech') },
      { key: 'm', header: 'MFA', render: (u) => (u.mfa ? <Chip tone="good">On</Chip> : <Chip tone="warn">Off</Chip>) }, { key: 'l', header: 'Last active', render: (u) => fmtDate(u.lastActive) },
      { key: 's', header: 'Status', render: (u) => <Status s={u.status} /> },
    ]} /></Panel>
    <Modal open={show} onClose={() => setShow(false)} title="Invite a user" footer={<><button className="btn btn-ghost" type="button" onClick={() => setShow(false)}>Cancel</button><button className="btn btn-primary" type="button" onClick={invite}>Send invitation</button></>}>
      <Field label="Full name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Work email"><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@company.com" /></Field>
      <Field label="Role"><select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{roles.map((r) => <option key={r}>{r}</option>)}</select></Field>
    </Modal>
  </div>;
}

export function AuditScreen() {
  const st = useStore();
  const toast = useToast();
  const rows = st.inScope(st.audit);
  return <div className="page">
    <PageHeader title="Audit log" subtitle="A tamper-evident, hash-chained record of who did what, and when." actions={<button type="button" className="btn btn-secondary" onClick={() => { const r = verifyChain(st.audit); toast(r.ok ? `Chain intact: ${st.audit.length} entries verified.` : `Chain broken at entry ${r.brokenAt}.`, r.ok ? 'ok' : 'err'); }}><ShieldCheck size={16} />Verify chain</button>} />
    <Stats><Stat label="Entries" value={rows.length} /><Stat label="Actors" value={new Set(rows.map((e) => e.actor)).size} /><Stat label="Today" value={rows.filter((e) => Date.now() - new Date(e.at).getTime() < 86400000).length} /><Stat label="Hashing" value="SHA-256" hint="each entry seals the previous" /></Stats>
    <Panel><DataTable rows={[...rows].reverse()} pageSize={15} search={(e) => `${e.actor} ${e.action} ${e.target}`} columns={[
      { key: 'a', header: 'When', render: (e) => fmtDateTime(e.at) }, { key: 'u', header: 'Actor', render: (e) => e.actor },
      { key: 'x', header: 'Action', render: (e) => <code>{e.action}</code> }, { key: 't', header: 'Target', render: (e) => e.target },
      ...(st.scope === 'all' ? [{ key: 'c', header: 'Client', render: (e: (typeof rows)[number]) => clientName(e.clientId) }] : []),
      { key: 'h', header: 'Hash', render: (e) => <code className="hash" title={e.hash}>{short(e.hash)}</code> },
    ]} /></Panel>
  </div>;
}

export function PlatformScreen() {
  const st = useStore();
  const toast = useToast();
  const [profiles, setProfiles] = useState<Record<string, boolean>>({ quick: true, blackbox: true, api: true, cloud: true, code: true, network: true, authenticated: false });
  return <div className="page">
    <PageHeader title="Platform settings" subtitle="Kill switch, scanner profiles and data regions." />
    <Panel title="Kill switch" className={st.killGlobal ? 'danger-panel' : ''}>
      <div className="kill-row"><span className={`kill-ico${st.killGlobal ? ' on' : ''}`}><Power size={22} /></span><div className="grow"><b>{st.killGlobal ? 'All testing is stopped' : 'Testing is allowed inside signed scopes'}</b><small className="muted">Stops queued and running jobs for every client. It always wins over schedules and approvals.</small></div>
        <button type="button" className={`btn ${st.killGlobal ? 'btn-primary' : 'btn-danger'}`} onClick={() => { st.setKill('global', !st.killGlobal); toast(st.killGlobal ? 'Testing resumed.' : 'Kill switch engaged. All testing stopped.', st.killGlobal ? 'ok' : 'err'); }}>{st.killGlobal ? 'Resume testing' : 'Stop all testing'}</button></div>
      <DataTable rows={CLIENTS} columns={[{ key: 'c', header: 'Client', render: (c) => c.name }, { key: 'r', header: 'Data region', render: (c) => c.region }, { key: 'k', header: 'Testing', render: (c) => <Toggle on={!st.killClients.includes(c.id)} label={`Allow testing for ${c.name}`} onChange={(v) => { st.setKill(c.id, !v); toast(v ? `Testing allowed for ${c.name}` : `Testing stopped for ${c.name}`, v ? 'ok' : 'err'); }} /> }]} />
    </Panel>
    <Panel title="Scanner profiles"><ul className="settings">{Object.entries(profiles).map(([k, v]) => <li key={k}><div><b>{human(k)}</b><small className="muted">{k === 'authenticated' ? 'Logged-in testing with test accounts (planned)' : k === 'quick' ? 'Passive checks: DNS, TLS, email, headers' : 'Active, rate-limited tests inside the signed window'}</small></div><Toggle on={v} label={`${k} profile`} onChange={(nv) => { setProfiles({ ...profiles, [k]: nv }); st.log(nv ? 'scanner.profile.enabled' : 'scanner.profile.disabled', k); }} /></li>)}</ul></Panel>
    <Panel title="Demo data"><p className="muted">{st.source === 'database' ? 'The four demo clients are fictional and shared by everyone using the demo. They reset every night at 02:00 India time; resetting now restores them for everyone. Real clients are never touched.' : 'This portal runs on fictional demo data stored in your browser. Reset it to the original state at any time.'}</p><button type="button" className="btn btn-secondary" onClick={() => { void st.reset().then((r) => toast(r.message, r.ok ? 'ok' : 'err')); }}>Reset demo data</button></Panel>
  </div>;
}
