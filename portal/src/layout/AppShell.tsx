import { Bell, ChevronDown, LogOut, Menu, PanelLeftClose, PanelLeftOpen, RotateCcw, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROLE_LABEL } from '../auth/types';
import { DemoBadge, LogoMark, ThemeToggle, Wordmark } from '../components/common';
import { featureById, menuFor, visibleFeatures } from '../features/registry';
import { CLIENTS, NOTIFICATIONS } from '../data/seed';
import { clientName, useStore } from '../data/store';
import { ago } from '../ui/ui';

const read = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

function Sidebar({ collapsed, open, onClose }: { collapsed: boolean; open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [closedGroups, setClosedGroups] = useState<string[]>(() => JSON.parse(read('portal-closed-groups', '[]')) as string[]);
  const groups = useMemo(() => menuFor(user!.role, query), [user, query]);
  const toggleGroup = (id: string) => setClosedGroups((c) => { const n = c.includes(id) ? c.filter((x) => x !== id) : [...c, id]; write('portal-closed-groups', JSON.stringify(n)); return n; });

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}${open ? ' open' : ''}`} id="sidebar" aria-label="Sidebar">
      <div className="sb-head">
        <Link className="brand" to="/app" aria-label="Dashboard"><LogoMark size={32} /><Wordmark /></Link>
        <button type="button" className="icon-btn sb-close" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
      </div>
      <div className="sb-search">
        <Search size={16} aria-hidden="true" />
        <input type="search" placeholder="Find a module" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Find a module" />
      </div>
      <nav className="sb-nav" aria-label="Main navigation">
        {groups.length === 0 && <p className="sb-empty">No module matches “{query}”.</p>}
        {groups.map((g) => {
          const shut = !query && g.collapsible && closedGroups.includes(g.id);
          return (
            <div className="sb-group" key={g.id}>
              {g.collapsible
                ? <button type="button" className="sb-group-h" aria-expanded={!shut} onClick={() => toggleGroup(g.id)}><span>{g.label}</span><ChevronDown size={14} /></button>
                : <p className="sb-group-h">{g.label}</p>}
              {!shut && <ul>{g.items.map((it) => (
                <li key={it.id}>
                  <NavLink to={it.id === 'dashboard' ? '/app' : `/app/${it.id}`} end className={({ isActive }) => `sb-link${isActive ? ' active' : ''}`} title={collapsed ? it.label : undefined} onClick={onClose}>
                    <it.icon size={18} aria-hidden="true" /><span className="sb-label">{it.label}</span>{!it.ready && <span className="sb-soon" aria-label="in development">Soon</span>}
                  </NavLink>
                </li>
              ))}</ul>}
            </div>
          );
        })}
      </nav>
      <div className="sb-foot"><span className="sb-count">{visibleFeatures(user!.role).length} modules</span><DemoBadge /></div>
    </aside>
  );
}

/** Says plainly when the database refused a change; the store has already reloaded the real data. */
function SyncBanner() {
  const st = useStore();
  if (!st.syncError) return null;
  return <div className="sync-banner" role="alert"><span>{st.syncError}</span><button type="button" className="btn btn-sm btn-ghost" onClick={st.clearSyncError}>Dismiss</button></div>;
}

function UserMenu() {
  const { user, signOut } = useAuth();
  const st = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  const initials = user!.name.split(' ').map((p) => p[0]).slice(0, 2).join('');
  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-btn" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((v) => !v)}>
        <span className="avatar" aria-hidden="true">{initials}</span><span className="user-name">{user!.name}</span><ChevronDown size={15} />
      </button>
      {open && (
        <div className="popover" role="menu">
          <div className="pop-head"><b>{user!.name}</b><small>{user!.email}</small><span className="role-chip">{ROLE_LABEL[user!.role]}</span></div>
          {(st.source === 'demo' || user!.role === 'super_admin') && <button type="button" role="menuitem" className="pop-item" onClick={() => { void st.reset(); setOpen(false); }}><RotateCcw size={16} />Reset demo data</button>}
          <button type="button" role="menuitem" className="pop-item" onClick={() => void signOut()}><LogOut size={16} />Sign out</button>
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const st = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const notes = st.inScope(NOTIFICATIONS);
  const unread = notes.filter((n) => !n.read && !st.readNotes.includes(n.id)).length;
  return (
    <div className="user-menu">
      <button type="button" className="icon-btn badge-host" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open} onClick={() => setOpen((v) => !v)}><Bell size={18} />{unread > 0 && <span className="badge-dot">{unread}</span>}</button>
      {open && <div className="popover narrow" role="dialog" aria-label="Notifications">
        <div className="pop-title"><b>Notifications</b>{unread > 0 && <button type="button" className="link-btn" onClick={st.markNotesRead}>Mark all read</button>}</div>
        {notes.length === 0 ? <p className="pop-empty"><Bell size={22} /><b>No notifications</b></p> : <ul className="notes">{notes.map((n) => <li key={n.id}><button type="button" className={!n.read && !st.readNotes.includes(n.id) ? 'unread' : ''} onClick={() => { setOpen(false); nav(n.link); }}><b>{n.title}</b><small>{n.body} · {ago(n.at)}</small></button></li>)}</ul>}
      </div>}
    </div>
  );
}

/** Staff choose which client they are working on; client users see only their own organisation. */
function ClientSwitcher() {
  const st = useStore();
  if (!st.isStaff) return <span className="org-pill" title="Organisation">{clientName(st.fixedClient ?? 'c1')}</span>;
  return (
    <select className="client-switch" value={st.scope} onChange={(e) => st.setScope(e.target.value)} aria-label="Client">
      <option value="all">All clients</option>{CLIENTS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );
}

/** Jump to any module the person can see. */
function ModuleSearch() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const results = q.trim() ? visibleFeatures(user!.role).filter((f) => f.label.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  const go = (id: string) => { setQ(''); nav(id === 'dashboard' ? '/app' : `/app/${id}`); };
  return (
    <div className="top-search">
      <Search size={16} aria-hidden="true" />
      <input type="search" placeholder="Search modules" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search modules"
        onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) go(results[0].id); if (e.key === 'Escape') setQ(''); }} />
      {results.length > 0 && <ul className="popover results" role="listbox">{results.map((r) => <li key={r.id}><button type="button" onClick={() => go(r.id)}><r.icon size={16} />{r.label}</button></li>)}</ul>}
    </div>
  );
}

export function AppShell() {
  const { user } = useAuth();
  const st = useStore();
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(() => read('portal-sidebar', 'open') === 'collapsed');
  const [mobileOpen, setMobileOpen] = useState(false);
  const id = loc.pathname.replace(/^\/app\/?/, '').split('/')[0] || 'dashboard';
  const title = featureById(id)?.label ?? 'Not found';

  useEffect(() => { setMobileOpen(false); }, [loc.pathname]);
  useEffect(() => { document.title = `${title} · ${user!.organisation}`; }, [title, user]);
  useEffect(() => {
    if (!mobileOpen) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileOpen(false); };
    document.addEventListener('keydown', esc); document.body.classList.add('no-scroll');
    return () => { document.removeEventListener('keydown', esc); document.body.classList.remove('no-scroll'); };
  }, [mobileOpen]);
  const toggleCollapse = () => setCollapsed((c) => { write('portal-sidebar', c ? 'open' : 'collapsed'); return !c; });

  return (
    <div className={`shell${collapsed ? ' is-collapsed' : ''}`}>
      <a className="skip-link" href="#content">Skip to content</a>
      <Sidebar collapsed={collapsed} open={mobileOpen} onClose={() => setMobileOpen(false)} />
      {mobileOpen && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <div className="main">
        <header className="topbar">
          <button type="button" className="icon-btn only-mobile" onClick={() => setMobileOpen(true)} aria-label="Open menu" aria-controls="sidebar" aria-expanded={mobileOpen}><Menu size={20} /></button>
          <button type="button" className="icon-btn only-desktop" onClick={toggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}</button>
          <ClientSwitcher />
          <ModuleSearch />
          <div className="top-actions"><Notifications /><ThemeToggle /><UserMenu /></div>
        </header>
        <main id="content" className="content" tabIndex={-1}><SyncBanner />{st.ready ? <Outlet /> : <div className="boot" role="status">Loading your data…</div>}</main>
      </div>
    </div>
  );
}
