/**
 * The app's data store. Two sources, one interface, so screens never change:
 *  - demo mode: the seed plus every change made in this browser, saved to localStorage;
 *  - Supabase mode (VITE_AUTH_MODE=supabase): rows from the database, which applies row level
 *    security, the scan gate and the audit chain on the server.
 * Changes show at once and are then saved. If the server refuses one, the store says why and
 * reloads, so the screen always ends up showing what the database holds.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useSupabase } from '../lib/supabase';
import { explain, loadRemote, PLATFORM, remoteAudit, remoteCheckOwnership, remoteInvite, remoteReset, saveIntegration, saveRow, saveSetting, type Collection, type RowTypes } from './remote';
import * as S from './seed';
import { sha256 } from './sha256';
import type { AiRun, Asset, AuditEvent, Finding, FindingStatus, Integration, Report, Request, Scan, Schedule, User } from './types';

const KEY = 'portal-demo-state-v2';
const NOTES_KEY = 'portal-notes-read';
const STAFF = ['super_admin', 'security_lead', 'security_analyst', 'auditor'];

interface State {
  findings: Finding[]; requests: Request[]; reports: Report[]; assets: Asset[]; scans: Scan[]; schedules: Schedule[];
  integrations: Integration[]; aiRuns: AiRun[]; users: User[]; audit: AuditEvent[]; readNotes: string[];
  killGlobal: boolean; killClients: string[]; aiProviderRoles: Record<string, string>;
}
/** The demo data is plain JSON, so a JSON copy is a full, independent clone. */
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const fresh = (): State => ({
  findings: clone(S.FINDINGS), requests: clone(S.REQUESTS), reports: clone(S.REPORTS), assets: clone(S.ASSETS),
  scans: clone(S.SCANS), schedules: clone(S.SCHEDULES), integrations: clone(S.INTEGRATIONS), aiRuns: clone(S.AI_RUNS),
  users: clone(S.USERS), audit: S.buildAudit(), readNotes: [], killGlobal: false, killClients: [], aiProviderRoles: {},
});
const empty = (): State => ({
  findings: [], requests: [], reports: [], assets: [], scans: [], schedules: [], integrations: [], aiRuns: [], users: [], audit: [],
  readNotes: readNotes(), killGlobal: false, killClients: [], aiProviderRoles: {},
});
function readNotes(): string[] { try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '[]') as string[]; } catch { return []; } }
function load(): State {
  if (useSupabase) return empty();
  try { const s = localStorage.getItem(KEY); return s ? { ...fresh(), ...(JSON.parse(s) as Partial<State>) } : fresh(); } catch { return fresh(); }
}
/** Short random ids: unique enough for records created by many people at once. */
const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export type ClientScope = 'all' | string;
export type Outcome = { ok: boolean; message: string };
interface StoreValue extends State {
  scope: ClientScope; setScope: (s: ClientScope) => void; isStaff: boolean; fixedClient: string | null;
  inScope: <T extends { clientId: string }>(rows: T[]) => T[];
  actor: string;
  /** Data source: 'demo' (this browser) or 'database' (Supabase). */
  source: 'demo' | 'database';
  /** False until the first load from the database finishes. */
  ready: boolean;
  /** The last change the server refused, in plain words. */
  syncError: string; clearSyncError: () => void;
  updateFinding: (id: string, patch: Partial<Finding>, action: string) => void;
  addComment: (id: string, body: string) => void;
  addRequest: (r: Omit<Request, 'id' | 'at' | 'by' | 'status'>) => Request;
  setRequestStatus: (id: string, status: Request['status']) => void;
  addAsset: (a: Omit<Asset, 'id' | 'addedAt' | 'state'>) => Asset;
  verifyAsset: (id: string) => Promise<Outcome>;
  startScan: (assetId: string, profile: Scan['profile']) => { ok: boolean; reason?: string };
  toggleSchedule: (id: string) => void;
  toggleIntegration: (id: string) => void;
  generateReport: (clientId: string, kind: Report['kind'], title: string, framework?: string) => Report;
  publishReport: (id: string) => void;
  decideAiRun: (id: string, status: 'approved' | 'rejected') => void;
  setAiProviderRole: (id: string, role: string) => void;
  inviteUser: (name: string, email: string, role: string, clientId?: string) => Promise<Outcome>;
  setKill: (target: 'global' | string, on: boolean) => void;
  markNotesRead: () => void;
  log: (action: string, target: string, clientId?: string) => void;
  reset: () => Promise<Outcome>;
  reload: () => void;
}
const Ctx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [state, setState] = useState<State>(load);
  const [ready, setReady] = useState(!useSupabase);
  const [syncError, setSyncError] = useState('');
  const isStaff = !!user && STAFF.includes(user.role);
  const fixedClient = user && !isStaff ? user.clientId ?? 'c1' : null;
  const [scope, setScope] = useState<ClientScope>(fixedClient ?? 'all');
  useEffect(() => { setScope(fixedClient ?? 'all'); }, [fixedClient]);
  useEffect(() => {
    try {
      if (useSupabase) localStorage.setItem(NOTES_KEY, JSON.stringify(state.readNotes));
      else localStorage.setItem(KEY, JSON.stringify(state));
    } catch { /* storage full or blocked */ }
  }, [state]);
  const actor = user?.name ?? 'System';

  // Database mode: load what this person may see, and load again whenever a change is refused.
  const loading = useRef(0);
  const reload = useCallback(() => {
    if (!useSupabase) return;
    const n = ++loading.current;
    loadRemote()
      .then((d) => { if (n === loading.current) setState((s) => ({ ...s, ...d })); })
      .catch((e: unknown) => { if (n === loading.current) setSyncError(explain(e)); })
      .finally(() => { if (n === loading.current) setReady(true); });
  }, []);
  useEffect(() => { reload(); }, [reload, user?.id]);

  const fail = useCallback((e: unknown) => { setSyncError(explain(e)); reload(); }, [reload]);

  const append = (s: State, action: string, target: string, clientId: string): State => {
    const prev = [...s.audit].reverse().find((e) => e.clientId === clientId)?.hash ?? S.GENESIS;
    const at = new Date().toISOString();
    const id = s.audit.reduce((n, e) => Math.max(n, e.id), 0) + 1;
    return { ...s, audit: [...s.audit, { id, clientId, at, actor, action, target, prev, hash: sha256(`${prev}|${at}|${actor}|${action}|${target}`) }] };
  };
  /** Records an action in the audit log, after its change (if any) is saved. */
  const commit = (save: (() => Promise<unknown>) | null, action: string, target: string, clientId: string) => {
    if (!useSupabase) { setState((s) => append(s, action, target, clientId)); return; }
    (save ? save() : Promise.resolve())
      .then(() => remoteAudit(action, target, clientId))
      .then((ev) => setState((s) => ({ ...s, audit: [...s.audit, ev] })))
      .catch(fail);
  };
  /** Changes one record, shows it at once, then saves it and logs the action. */
  function change<K extends Collection>(k: K, id: string, fn: (row: RowTypes[K]) => RowTypes[K], action: string, target = id) {
    const cur = (state[k] as RowTypes[K][]).find((r) => r.id === id);
    if (!cur) return;
    const next = fn(cur);
    setState((s) => ({ ...s, [k]: (s[k] as RowTypes[K][]).map((r) => (r.id === id ? next : r)) }));
    commit(useSupabase ? () => saveRow(k, next, false) : null, action, target, next.clientId);
  }
  function add<K extends Collection>(k: K, row: RowTypes[K], action: string, target = row.id) {
    setState((s) => ({ ...s, [k]: [row, ...(s[k] as RowTypes[K][])] }));
    commit(useSupabase ? () => saveRow(k, row, true) : null, action, target, row.clientId);
  }

  const value = useMemo<StoreValue>(() => ({
    ...state, scope, setScope, isStaff, fixedClient, actor, ready, syncError, reload,
    source: useSupabase ? 'database' : 'demo',
    clearSyncError: () => setSyncError(''),
    inScope: (rows) => (scope === 'all' ? rows : rows.filter((r) => r.clientId === scope)),
    log: (action, target, clientId = PLATFORM) => commit(null, action, target, clientId),
    updateFinding: (id, patch, action) => change('findings', id, (f) => ({ ...f, ...patch }), action),
    addComment: (id, body) => change('findings', id, (f) => ({ ...f, comments: [...f.comments, { id: newId('cm'), author: actor, kind: isStaff ? 'staff' : 'client', at: new Date().toISOString(), body }] }), 'finding.commented'),
    addRequest: (r) => { const req: Request = { ...r, id: newId('Q'), at: new Date().toISOString(), by: actor, status: 'requested' }; add('requests', req, `request.${r.kind}`); return req; },
    setRequestStatus: (id, status) => change('requests', id, (r) => ({ ...r, status }), `request.${status}`),
    addAsset: (a) => { const asset: Asset = { ...a, id: newId('A'), addedAt: new Date().toISOString(), state: 'pending' }; add('assets', asset, 'asset.added', asset.target); return asset; },
    verifyAsset: async (id) => {
      const a = state.assets.find((x) => x.id === id);
      if (!a) return { ok: false, message: 'Asset not found.' };
      if (!useSupabase || isStaff) {
        // Demo mode, or an analyst confirming ownership they checked themselves.
        change('assets', id, (x) => ({ ...x, state: useSupabase ? 'approved' : 'verified' }), useSupabase ? 'asset.ownership_approved' : 'asset.ownership_verified');
        return { ok: true, message: useSupabase ? 'Ownership approved. The asset can now be added to a signed scope.' : 'Ownership verified. The asset can now be added to a signed scope.' };
      }
      try {
        const r = await remoteCheckOwnership(id);
        if (r === 'verified' || r === 'already_verified') { reload(); return { ok: true, message: 'Ownership verified. The asset can now be added to a signed scope.' }; }
        return { ok: false, message: r === 'not_found' ? 'We could not find the verification record yet. DNS changes can take up to an hour; try again later.'
          : r === 'manual' ? 'This type of asset is verified by the security team. They have been told.'
          : 'The automatic check is not available right now. The security team can confirm ownership for you.' };
      } catch (e) { return { ok: false, message: explain(e) }; }
    },
    startScan: (assetId, profile) => {
      // The same rules run again in the database (gate_scan) before anything is queued.
      const a = state.assets.find((x) => x.id === assetId);
      if (!a) return { ok: false, reason: 'Asset not found.' };
      if (state.killGlobal || state.killClients.includes(a.clientId)) return { ok: false, reason: 'The kill switch is on. Testing is stopped.' };
      if (a.state === 'pending') return { ok: false, reason: 'Ownership is not verified for this asset yet.' };
      const scope0 = S.SCOPES.find((x) => x.clientId === a.clientId);
      if (!scope0 || (!scope0.assetIds.includes(a.id) && profile !== 'quick')) return { ok: false, reason: 'This asset is not in the signed scope. Only the passive quick check is allowed.' };
      const scan: Scan = { id: newId('J'), clientId: a.clientId, assetId, profile, status: 'queued', progress: 0, startedAt: new Date().toISOString(), findings: 0, requestedBy: actor, worker: 'sc-bom-1 · Mumbai' };
      add('scans', scan, 'scan.queued');
      return { ok: true };
    },
    toggleSchedule: (id) => change('schedules', id, (x) => ({ ...x, enabled: !x.enabled }), 'schedule.toggled'),
    toggleIntegration: (id) => {
      const cur = state.integrations.find((x) => x.id === id);
      if (!cur) return;
      const next = { ...cur, connected: !cur.connected };
      setState((s) => ({ ...s, integrations: s.integrations.map((x) => (x.id === id ? next : x)) }));
      commit(useSupabase ? () => saveIntegration(next) : null, 'integration.toggled', id, PLATFORM);
    },
    generateReport: (clientId, kind, title, framework) => {
      const ids = state.findings.filter((f) => f.clientId === clientId && f.status !== 'draft' && (kind !== 'retest' || f.status === 'fixed') && (kind !== 'cloud' || f.module === 'cloud') && (kind !== 'ai' || f.module === 'ai')).map((f) => f.id);
      const open = state.findings.filter((f) => ids.includes(f.id) && !['fixed', 'false_positive'].includes(f.status));
      const score = Math.max(20, 100 - Math.round(open.reduce((n, f) => n + f.risk, 0) / Math.max(1, ids.length) * 0.6));
      const rep: Report = { id: newId('R'), clientId, title, kind, status: 'draft', createdAt: new Date().toISOString(), author: actor, findingIds: ids, score, sha256: sha256(`${clientId}|${title}|${ids.join(',')}|${Date.now()}`), framework };
      add('reports', rep, 'report.drafted');
      return rep;
    },
    publishReport: (id) => change('reports', id, (r) => ({ ...r, status: 'published', publishedAt: new Date().toISOString() }), 'report.published'),
    decideAiRun: (id, status) => change('aiRuns', id, (x) => ({ ...x, status }), `ai.${status}`),
    setAiProviderRole: (id, role) => {
      const roles = { ...state.aiProviderRoles, [id]: role };
      setState((s) => ({ ...s, aiProviderRoles: roles }));
      commit(useSupabase ? () => saveSetting('ai_provider_roles', roles) : null, 'ai.provider.updated', id, PLATFORM);
    },
    inviteUser: async (name, email, role, clientId) => {
      if (!useSupabase) {
        setState((s) => append({ ...s, users: [{ id: newId('u'), name, email, role, clientId, mfa: false, lastActive: new Date().toISOString(), status: 'invited' }, ...s.users] }, 'user.invited', email, clientId ?? PLATFORM));
        return { ok: true, message: 'Invitation sent. The link works once, for 72 hours.' };
      }
      try {
        const r = await remoteInvite(name, email, role, clientId);
        reload();
        return { ok: true, message: r === 'approved' ? `${email} is approved and can now sign in.` : `${email} is invited. They get access the first time they sign in with this email (Google, Microsoft or a password reset link).` };
      } catch (e) { return { ok: false, message: explain(e) }; }
    },
    setKill: (target, on) => {
      const global = target === 'global';
      const clients = on ? [...new Set([...state.killClients, target])] : state.killClients.filter((c) => c !== target);
      setState((s) => (global ? { ...s, killGlobal: on } : { ...s, killClients: clients }));
      commit(useSupabase ? () => (global ? saveSetting('kill_global', on) : saveSetting('kill_clients', clients)) : null, on ? 'killswitch.engaged' : 'killswitch.released', target, global ? PLATFORM : target);
    },
    markNotesRead: () => setState((s) => ({ ...s, readNotes: S.NOTIFICATIONS.map((n) => n.id) })),
    reset: async () => {
      if (!useSupabase) { try { localStorage.removeItem(KEY); } catch { /* blocked */ } setState(fresh()); return { ok: true, message: 'Demo data reset.' }; }
      try { await remoteReset(); reload(); return { ok: true, message: 'Demo data reset for everyone.' }; } catch (e) { return { ok: false, message: explain(e) }; }
    },
  }), [state, scope, isStaff, fixedClient, actor, ready, syncError, reload, fail]); // eslint-disable-line react-hooks/exhaustive-deps

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}

/**
 * Verifies the audit log. Each client (and the platform) has its own chain, and every entry must
 * hash its predecessor in that chain. Returns the first broken entry id.
 */
export function verifyChain(events: AuditEvent[]): { ok: boolean; brokenAt?: number } {
  const prev: Record<string, string> = {};
  for (const e of [...events].sort((a, b) => a.id - b.id)) {
    const expected = prev[e.clientId] ?? S.GENESIS;
    if (e.prev !== expected || sha256(`${e.prev}|${e.at}|${e.actor}|${e.action}|${e.target}`) !== e.hash) return { ok: false, brokenAt: e.id };
    prev[e.clientId] = e.hash;
  }
  return { ok: true };
}

export const clientName = (id: string) => (id === PLATFORM ? 'Platform' : S.CLIENTS.find((c) => c.id === id)?.name ?? id);
export const assetName = (assets: Asset[], id: string) => assets.find((a) => a.id === id)?.target ?? id;
export const OPEN_STATUSES: FindingStatus[] = ['open', 'in_remediation', 'fix_submitted', 'retest_requested'];
