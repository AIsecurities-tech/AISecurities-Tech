import { ArrowRight, CheckCircle2, Circle, Clock, Construction, FileText, Fingerprint, Hammer, PenLine, Radar } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROLE_LABEL } from '../auth/types';
import { canSee, featureById, GROUPS, visibleFeatures } from '../features/registry';
import { SCREENS } from '../screens';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export function DashboardPage() {
  const { user } = useAuth();
  const mine = visibleFeatures(user!.role);
  const ready = mine.filter((f) => f.ready).length;
  const kpis = [['Security score', 'Appears after your first assessment'], ['Critical and high', 'No findings yet'], ['Fixed on time', 'Tracked once findings arrive'], ['Assets', 'Add your first domain']];
  const start = [
    [Fingerprint, 'Add and verify a domain', 'Prove you own it with a DNS record or a file.', 'assets'],
    [PenLine, 'Sign your testing scope', 'Choose assets, a testing window and an emergency contact.', 'vapt'],
    [Radar, 'Run your first check', 'Results appear as analysts review them.', 'attack-surface'],
    [FileText, 'Share your report', 'Executive and technical reports, plus a certificate.', 'reports'],
  ] as const;
  return (
    <div className="page">
      <header className="page-head">
        <div><p className="eyebrow">{ROLE_LABEL[user!.role]} · {user!.organisation}</p><h1>{greeting()}, {user!.name.split(' ')[0]}</h1><p className="muted">Here is where your security stands. Modules are being added one by one.</p></div>
      </header>

      <section className="kpis" aria-label="Key figures">
        {kpis.map(([t, s]) => <article className="kpi" key={t}><small>{t}</small><b aria-label="No data yet">—</b><span>{s}</span></article>)}
      </section>

      <div className="two-col">
        <section className="panel" aria-labelledby="gs-h">
          <h2 id="gs-h">Get started</h2>
          <ol className="checklist">{start.map(([I, t, x, to], i) => (
            <li key={t}><span className="step-n">{i + 1}</span><I size={20} aria-hidden="true" /><div><b>{t}</b><small>{x}</small></div>
              <Link className="text-link" to={`/app/${to}`}>Open <ArrowRight size={14} /></Link></li>
          ))}</ol>
        </section>
        <section className="panel" aria-labelledby="pr-h">
          <h2 id="pr-h">Portal progress</h2>
          <p className="muted small">{ready} of {mine.length} modules are live. The rest are templates and arrive in upcoming releases.</p>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={mine.length} aria-valuenow={ready}><i style={{ width: `${Math.max(4, (ready / mine.length) * 100)}%` }} /></div>
          <ul className="group-progress">{GROUPS.map((g) => { const items = mine.filter((f) => f.group === g.id); if (!items.length) return null; const r = items.filter((f) => f.ready).length; return <li key={g.id}><span>{g.label}</span><span className="muted">{r}/{items.length} live</span></li>; })}</ul>
        </section>
      </div>

      <section className="panel" aria-labelledby="md-h">
        <h2 id="md-h">Your modules</h2>
        <div className="module-grid">{mine.filter((f) => f.id !== 'dashboard').slice(0, 12).map((f) => (
          <Link key={f.id} to={`/app/${f.id}`} className="module-card"><span className="ico-tile"><f.icon size={20} /></span><span><b>{f.label}</b><small>{f.summary}</small></span>{f.ready ? <span className="chip ok">Live</span> : <span className="chip soon">Soon</span>}</Link>
        ))}</div>
      </section>
    </div>
  );
}

export function FeaturePage() {
  const { featureId = '' } = useParams();
  const { user } = useAuth();
  const feature = featureById(featureId);
  if (!feature || !canSee(feature, user!.role)) return <NotFoundPage inApp />;
  const Screen = SCREENS[feature.id];
  if (Screen) return <Screen />;
  const group = GROUPS.find((g) => g.id === feature.group)?.label;
  return (
    <div className="page">
      <header className="page-head">
        <span className="ico-tile big"><feature.icon size={26} /></span>
        <div><p className="eyebrow">{group}</p><h1>{feature.label}</h1><p className="muted">{feature.summary}</p></div>
        <span className="chip soon big"><Construction size={15} />In development</span>
      </header>
      <section className="empty-state panel">
        <div className="empty-art" aria-hidden="true"><feature.icon size={40} /><Hammer size={22} className="badge-ico" /></div>
        <h2>This module is coming in a future release</h2>
        <p className="muted">The screen layout is ready. Its data and actions will be switched on when this module is released.</p>
      </section>
      <section className="panel" aria-labelledby="wm-h">
        <h2 id="wm-h">What this module will do</h2>
        <ul className="feature-list">{feature.highlights.map((h) => <li key={h}><Circle size={16} aria-hidden="true" /><span>{h}</span></li>)}</ul>
      </section>
      <section className="panel muted-panel">
        <Clock size={18} aria-hidden="true" /><p>Want this module sooner? Tell your account manager, and we will prioritise it in the release plan.</p>
      </section>
    </div>
  );
}

export function NotFoundPage({ inApp = false }: { inApp?: boolean }) {
  return (
    <div className={inApp ? 'page' : 'page standalone'}>
      <section className="empty-state panel">
        <div className="empty-art" aria-hidden="true"><CheckCircle2 size={40} /></div>
        <h1>We could not find that page</h1>
        <p className="muted">It may have moved, or your role may not include it.</p>
        <Link className="btn btn-primary" to={inApp ? '/app' : '/login'}>{inApp ? 'Back to the dashboard' : 'Go to sign in'}</Link>
      </section>
    </div>
  );
}
