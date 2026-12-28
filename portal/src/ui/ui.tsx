import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Severity } from '../data/types';

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const ago = (iso: string) => { const d = (Date.now() - new Date(iso).getTime()) / 60000; return d < 1 ? 'just now' : d < 60 ? `${Math.round(d)} min ago` : d < 1440 ? `${Math.round(d / 60)} h ago` : `${Math.round(d / 1440)} d ago`; };
export const money = (n: number, cur: 'INR' | 'USD') => new Intl.NumberFormat(cur === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: cur, maximumFractionDigits: cur === 'INR' ? 0 : 2 }).format(n);
export const short = (hash: string) => `${hash.slice(0, 10)}…${hash.slice(-6)}`;

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: string; actions?: React.ReactNode; eyebrow?: string }) {
  return <header className="page-head"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{subtitle && <p className="muted">{subtitle}</p>}</div>{actions && <div className="head-actions">{actions}</div>}</header>;
}
export const Panel = ({ title, actions, children, className = '' }: { title?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) => (
  <section className={`panel ${className}`}>{(title || actions) && <div className="panel-h">{title && <h2>{title}</h2>}{actions}</div>}{children}</section>
);
export function Stat({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: string; tone?: 'bad' | 'good' | 'warn' }) {
  return <article className="kpi"><small>{label}</small><b className={tone ? `t-${tone}` : ''}>{value}</b>{hint && <span>{hint}</span>}</article>;
}
export const Stats = ({ children }: { children: React.ReactNode }) => <section className="kpis">{children}</section>;

const SEV_LABEL: Record<Severity, string> = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low', info: 'Info' };
export const Sev = ({ s }: { s: Severity }) => <span className={`sev sev-${s}`}>{SEV_LABEL[s]}</span>;
const STATUS_TONE: Record<string, string> = {
  open: 'bad', draft: 'muted', in_remediation: 'warn', fix_submitted: 'info', retest_requested: 'info', fixed: 'good', risk_accepted: 'plan', false_positive: 'muted',
  completed: 'good', running: 'info', queued: 'muted', failed: 'bad', cancelled: 'muted', connected: 'good', error: 'bad', pending: 'warn', not_connected: 'muted', degraded: 'warn',
  requested: 'warn', approved: 'info', scheduled: 'info', declined: 'muted', published: 'good', verified: 'info', active: 'good', invited: 'warn', disabled: 'muted', signed: 'good', expired: 'bad',
  new: 'bad', investigating: 'warn', contained: 'info', closed: 'good', paid: 'good', due: 'warn', overdue: 'bad', planning: 'muted', reporting: 'info', pass: 'good', fail: 'bad', warn: 'warn', rejected: 'muted',
};
export const human = (s: string) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
export const Status = ({ s, label }: { s: string; label?: string }) => <span className={`status st-${STATUS_TONE[s] ?? 'muted'}`}>{label ?? human(s)}</span>;
export const Chip = ({ children, tone = 'muted' }: { children: React.ReactNode; tone?: string }) => <span className={`status st-${tone}`}>{children}</span>;

export function Progress({ value, tone }: { value: number; tone?: 'bad' | 'warn' | 'good' }) {
  return <span className={`bar ${tone ?? ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><i style={{ width: `${Math.max(2, Math.min(100, value))}%` }} /></span>;
}
export const Score = ({ v }: { v: number }) => <span className={`score ${v >= 80 ? 'good' : v >= 60 ? 'warn' : 'bad'}`}>{v}</span>;
/** Risk is the opposite of a score: higher is worse. */
export const Risk = ({ v }: { v: number }) => <span className={`score ${v >= 70 ? 'bad' : v >= 40 ? 'warn' : 'good'}`} title="Risk score, higher is worse">{v}</span>;

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`toggle${on ? ' on' : ''}`} onClick={() => onChange(!on)}><i /></button>;
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return <div className="tabs" role="tablist">{tabs.map((t) => <button key={t.id} role="tab" type="button" aria-selected={value === t.id} className={value === t.id ? 'on' : ''} onClick={() => onChange(t.id)}>{t.label}{t.count !== undefined && <span className="tab-n">{t.count}</span>}</button>)}</div>;
}

export function Empty({ icon: Icon, title, text, action }: { icon?: React.ComponentType<{ size?: number }>; title: string; text?: string; action?: React.ReactNode }) {
  return <div className="empty">{Icon && <span className="ico-tile big"><Icon size={26} /></span>}<b>{title}</b>{text && <p className="muted">{text}</p>}{action}</div>;
}

export const KV = ({ rows }: { rows: [string, React.ReactNode][] }) => <dl className="kv">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;

/* ---------- Table ---------- */
export interface Column<T> { key: string; header: string; render: (row: T) => React.ReactNode; sort?: (row: T) => string | number; className?: string }
export interface Filter<T> { key: string; label: string; options: { value: string; label: string }[]; get: (row: T) => string }
export function DataTable<T extends { id: string | number }>({ rows, columns, search, filters = [], onRow, pageSize = 10, empty = 'Nothing to show yet.', initialSort, toolbar }: {
  rows: T[]; columns: Column<T>[]; search?: (row: T) => string; filters?: Filter<T>[]; onRow?: (row: T) => void; pageSize?: number; empty?: string; initialSort?: { key: string; dir: 1 | -1 }; toolbar?: React.ReactNode;
}) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<Record<string, string>>({});
  const [sort, setSort] = useState(initialSort ?? null);
  const [page, setPage] = useState(0);
  const shown = useMemo(() => {
    let out = rows.filter((r) => (!q || (search?.(r) ?? '').toLowerCase().includes(q.toLowerCase())) && filters.every((fl) => !f[fl.key] || fl.get(r) === f[fl.key]));
    const col = sort && columns.find((c) => c.key === sort.key);
    if (col?.sort) out = [...out].sort((a, b) => { const x = col.sort!(a), y = col.sort!(b); return (x > y ? 1 : x < y ? -1 : 0) * sort!.dir; });
    return out;
  }, [rows, q, f, sort, columns, filters, search]);
  useEffect(() => setPage(0), [q, f, rows.length]);
  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const slice = shown.slice(page * pageSize, page * pageSize + pageSize);
  return (
    <div className="table-wrap">
      {(search || filters.length > 0 || toolbar) && (
        <div className="table-tools">
          {search && <label className="tsearch"><Search size={15} aria-hidden="true" /><input type="search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search this table" /></label>}
          {filters.map((fl) => (
            <select key={fl.key} value={f[fl.key] ?? ''} onChange={(e) => setF({ ...f, [fl.key]: e.target.value })} aria-label={fl.label}>
              <option value="">{fl.label}: all</option>{fl.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ))}
          <span className="tcount">{shown.length} {shown.length === 1 ? 'item' : 'items'}</span>
          {toolbar}
        </div>
      )}
      <div className="table-scroll">
        <table className="table">
          <thead><tr>{columns.map((c) => (
            <th key={c.key} scope="col" className={c.className} aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
              {c.sort ? <button type="button" onClick={() => setSort({ key: c.key, dir: sort?.key === c.key ? (sort.dir === 1 ? -1 : 1) : -1 })}>{c.header}{sort?.key === c.key && (sort.dir === 1 ? <ArrowUp size={13} /> : <ArrowDown size={13} />)}</button> : c.header}
            </th>
          ))}</tr></thead>
          <tbody>
            {slice.length === 0 && <tr><td colSpan={columns.length} className="t-empty">{empty}</td></tr>}
            {slice.map((r) => (
              <tr key={r.id} className={onRow ? 'clickable' : ''} onClick={onRow ? () => onRow(r) : undefined} tabIndex={onRow ? 0 : undefined} onKeyDown={onRow ? (e) => { if (e.key === 'Enter') onRow(r); } : undefined}>
                {columns.map((c) => <td key={c.key} className={c.className}>{c.render(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && <div className="pager"><span>Page {page + 1} of {pages}</span><button type="button" className="icon-btn" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button><button type="button" className="icon-btn" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button></div>}
    </div>
  );
}

/* ---------- Drawer and modal ---------- */
function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [open, onClose]);
}
export function Drawer({ open, onClose, title, subtitle, children, footer }: { open: boolean; onClose: () => void; title: string; subtitle?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode }) {
  useEscape(open, onClose);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) ref.current?.focus(); }, [open]);
  if (!open) return null;
  return (<>
    <button type="button" className="overlay" aria-label="Close" onClick={onClose} />
    <aside className="drawer" role="dialog" aria-modal="true" aria-label={title} ref={ref} tabIndex={-1}>
      <header className="drawer-h"><div><h2>{title}</h2>{subtitle && <div className="drawer-sub">{subtitle}</div>}</div><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
      <div className="drawer-b">{children}</div>
      {footer && <footer className="drawer-f">{footer}</footer>}
    </aside>
  </>);
}
export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  useEscape(open, onClose);
  if (!open) return null;
  return (<>
    <button type="button" className="overlay" aria-label="Close" onClick={onClose} />
    <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <header className="drawer-h"><h2>{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
      <div className="modal-b">{children}</div>
      {footer && <footer className="drawer-f">{footer}</footer>}
    </div>
  </>);
}
export const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => <label className="field"><span>{label}</span>{children}{hint && <small className="hint">{hint}</small>}</label>;

/* ---------- Toasts ---------- */
const ToastCtx = createContext<(msg: string, tone?: 'ok' | 'err') => void>(() => undefined);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string; tone: 'ok' | 'err' }[]>([]);
  const push = (msg: string, tone: 'ok' | 'err' = 'ok') => { const id = Date.now() + Math.random(); setItems((x) => [...x, { id, msg, tone }]); setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3800); };
  return <ToastCtx.Provider value={push}>{children}<div className="toasts" role="status" aria-live="polite">{items.map((t) => <div key={t.id} className={`toast ${t.tone}`}>{t.msg}</div>)}</div></ToastCtx.Provider>;
}
export const useToast = () => useContext(ToastCtx);

/* ---------- Charts (inline SVG, no library) ---------- */
export function LineChart({ series, labels, height = 160 }: { series: { name: string; values: number[]; color?: string }[]; labels?: string[]; height?: number }) {
  const all = series.flatMap((s) => s.values); const max = Math.max(...all, 1), min = Math.min(...all, 0);
  const w = 600, h = height, pad = 24;
  const pt = (v: number, i: number, n: number) => [pad + (i * (w - pad * 2)) / Math.max(1, n - 1), h - pad - ((v - min) / Math.max(1, max - min)) * (h - pad * 2)] as const;
  return (
    <svg className="chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={series.map((s) => `${s.name}: ${s.values[s.values.length - 1]}`).join(', ')}>
      {[0, 0.5, 1].map((t) => <line key={t} x1={pad} x2={w - pad} y1={pad + t * (h - pad * 2)} y2={pad + t * (h - pad * 2)} className="grid" />)}
      {series.map((s, si) => {
        const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${pt(v, i, s.values.length).join(' ')}`).join(' ');
        const last = pt(s.values[s.values.length - 1]!, s.values.length - 1, s.values.length);
        return <g key={s.name}>{si === 0 && <path d={`${d} L${w - pad} ${h - pad} L${pad} ${h - pad}Z`} className="area" />}<path d={d} className="line" style={s.color ? { stroke: s.color } : undefined} /><circle cx={last[0]} cy={last[1]} r="4.5" className="dot" style={s.color ? { fill: s.color } : undefined} /></g>;
      })}
      {labels?.map((l, i) => (i % Math.ceil(labels.length / 6) === 0 ? <text key={l + i} x={pt(0, i, labels.length)[0]} y={h - 4} className="lbl" textAnchor="middle">{l}</text> : null))}
    </svg>
  );
}
export function Donut({ parts, label }: { parts: { name: string; value: number; color: string }[]; label: string }) {
  const total = parts.reduce((n, p) => n + p.value, 0); const base = total || 1; let acc = 0;
  return (
    <div className="donut-wrap">
      <svg className="donut" viewBox="0 0 42 42" role="img" aria-label={`${label}: ${parts.map((p) => `${p.name} ${p.value}`).join(', ')}`}>
        <circle cx="21" cy="21" r="15.9" className="track" />
        {parts.map((p) => { const len = (p.value / base) * 100; if (!len) return null; const el = <circle key={p.name} cx="21" cy="21" r="15.9" fill="none" stroke={p.color} strokeWidth="6" strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={25 - acc} />; acc += len; return el; })}
        <text x="21" y="22" textAnchor="middle" className="donut-n">{total}</text><text x="21" y="27.5" textAnchor="middle" className="donut-l">total</text>
      </svg>
      <ul className="legend">{parts.map((p) => <li key={p.name}><i style={{ background: p.color }} />{p.name}<b>{p.value}</b></li>)}</ul>
    </div>
  );
}
export function Bars({ rows, max, unit = '' }: { rows: { label: string; value: number; tone?: string }[]; max?: number; unit?: string }) {
  const m = max ?? Math.max(...rows.map((r) => r.value), 1);
  return <ul className="hbars">{rows.map((r) => <li key={r.label}><span className="hb-l">{r.label}</span><span className="hb-t"><i className={r.tone ?? ''} style={{ width: `${(r.value / m) * 100}%` }} /></span><b>{r.value}{unit}</b></li>)}</ul>;
}
export const SEV_COLORS: Record<Severity, string> = { critical: '#d1243f', high: '#e8730c', medium: '#d4a017', low: '#3b82f6', info: '#8b95a7' };
