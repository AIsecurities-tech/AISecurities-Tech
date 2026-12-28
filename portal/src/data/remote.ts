/**
 * Supabase data access for the store. Every row holds the record as JSON in `data`, shaped like the
 * types in ./types, so screens are the same in demo and database mode. Row level security on the
 * server decides what comes back; nothing here is trusted for access control.
 */
import { ROLE_LABEL, type Role } from '../auth/types';
import { supabase } from '../lib/supabase';
import type { AiRun, Asset, AuditEvent, Finding, Integration, Report, Request, Scan, Schedule, User } from './types';

export const TABLES = { findings: 'findings', requests: 'requests', reports: 'reports', assets: 'assets', scans: 'scans', schedules: 'schedules', aiRuns: 'ai_runs' } as const;
export type Collection = keyof typeof TABLES;
export interface RowTypes { findings: Finding; requests: Request; reports: Report; assets: Asset; scans: Scan; schedules: Schedule; aiRuns: AiRun }

/** The audit chain of platform-wide events (no client) is called "platform" in the app. */
export const PLATFORM = 'platform';

export interface RemoteData {
  findings: Finding[]; requests: Request[]; reports: Report[]; assets: Asset[]; scans: Scan[]; schedules: Schedule[]; aiRuns: AiRun[];
  integrations: Integration[]; users: User[]; audit: AuditEvent[]; killGlobal: boolean; killClients: string[]; aiProviderRoles: Record<string, string>;
}

/** Turns a Postgres or network error into a sentence for the person using the app. */
export function explain(e: unknown): string {
  const m = (e as { message?: string } | null)?.message ?? '';
  if (/fetch|network/i.test(m)) return 'We could not reach the database. Check your connection; your last change was not saved.';
  if (/row-level security|permission denied|not allowed/i.test(m)) return 'You do not have permission to make that change.';
  return m || 'The change could not be saved.';
}

function must<T>(r: { data: T | null; error: unknown }): T {
  if (r.error) throw r.error;
  return (r.data ?? []) as T;
}

/** Reads everything this person may see. PostgREST returns at most 1,000 rows per request, so pages are joined. */
async function all(table: string, select = 'data', order = 'id'): Promise<Record<string, unknown>[]> {
  const out: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const page = must(await supabase().from(table).select(select).order(order).range(from, from + 999)) as unknown as Record<string, unknown>[];
    out.push(...page);
    if (page.length < 1000) return out;
  }
}

const auditRow = (r: Record<string, unknown>): AuditEvent => ({
  id: Number(r.id), clientId: (r.client_id as string | null) ?? PLATFORM, at: r.at as string, actor: r.actor as string,
  action: r.action as string, target: r.target as string, prev: r.prev as string, hash: r.hash as string,
});

export async function loadRemote(): Promise<RemoteData> {
  const sb = supabase();
  const data = async <K extends Collection>(k: K) => (await all(TABLES[k])).map((r) => r.data as RowTypes[K]);
  const [findings, requests, reports, assets, scans, schedules, aiRuns, integrations, settings, profiles, invites, mfa, audit] = await Promise.all([
    data('findings'), data('requests'), data('reports'), data('assets'), data('scans'), data('schedules'), data('aiRuns'),
    all('integrations'), all('platform_settings', 'key,value', 'key'),
    all('profiles', 'id,email,name,role,client_id,status,created_at,last_active'), all('invitations', 'email,name,role,client_id,created_at,accepted_at', 'email'),
    sb.rpc('user_mfa_status').then((r) => (r.error ? [] : (r.data as { id: string; mfa: boolean }[]))),
    all('audit_log', 'id,client_id,at,actor,action,target,prev,hash'),
  ]);
  const setting = (k: string) => settings.find((s) => s.key === k)?.value;
  const mfaOn = new Set(mfa.filter((m) => m.mfa).map((m) => m.id));
  const users: User[] = [
    ...profiles.map((p) => ({
      id: p.id as string, name: p.name as string, email: p.email as string,
      role: p.role === 'pending' ? 'Waiting for approval' : ROLE_LABEL[p.role as Role] ?? (p.role as string),
      clientId: (p.client_id as string | null) ?? undefined, mfa: mfaOn.has(p.id as string),
      lastActive: (p.last_active as string | null) ?? (p.created_at as string), status: (p.role === 'pending' ? 'invited' : p.status) as User['status'],
    })),
    ...invites.filter((i) => !i.accepted_at).map((i) => ({
      id: `inv-${i.email as string}`, name: i.name as string, email: i.email as string, role: ROLE_LABEL[i.role as Role] ?? (i.role as string),
      clientId: (i.client_id as string | null) ?? undefined, mfa: false, lastActive: i.created_at as string, status: 'invited' as const,
    })),
  ];
  return {
    findings, requests, reports, assets, scans, schedules, aiRuns,
    integrations: integrations.map((r) => r.data as Integration),
    users, audit: audit.map(auditRow).sort((a, b) => a.id - b.id),
    killGlobal: setting('kill_global') === true,
    killClients: Array.isArray(setting('kill_clients')) ? (setting('kill_clients') as string[]) : [],
    aiProviderRoles: (setting('ai_provider_roles') as Record<string, string> | undefined) ?? {},
  };
}

/** Saves one record. New records are inserted and existing ones updated, so the server-side rules for each case apply. */
export async function saveRow<K extends Collection>(k: K, row: RowTypes[K] & { id: string; clientId: string }, isNew: boolean): Promise<void> {
  const table = supabase().from(TABLES[k]);
  must(isNew ? await table.insert({ id: row.id, client_id: row.clientId, data: row }) : await table.update({ data: row }).eq('id', row.id));
}

export async function saveIntegration(row: Integration): Promise<void> {
  must(await supabase().from('integrations').update({ data: row }).eq('id', row.id));
}

export async function saveSetting(key: 'kill_global' | 'kill_clients' | 'ai_provider_roles', value: unknown): Promise<void> {
  must(await supabase().from('platform_settings').upsert({ key, value }));
}

/** Appends to the audit chain. The server sets the actor, time and hash. */
export async function remoteAudit(action: string, target: string, clientId: string): Promise<AuditEvent> {
  const r = await supabase().rpc('append_audit', { p_action: action, p_target: target, p_client: clientId === PLATFORM ? null : clientId });
  return auditRow(must(r) as unknown as Record<string, unknown>);
}

const ROLE_KEY = Object.fromEntries(Object.entries(ROLE_LABEL).map(([k, v]) => [v, k])) as Record<string, Role>;

/** Invites a person, or approves someone who signed in and is waiting. Returns 'invited' or 'approved'. */
export async function remoteInvite(name: string, email: string, roleLabel: string, clientId?: string): Promise<string> {
  const r = await supabase().rpc('invite_user', { p_email: email, p_name: name, p_role: ROLE_KEY[roleLabel] ?? roleLabel, p_client: clientId ?? null });
  return must(r) as unknown as string;
}

/** Runs the ownership check on the server: verified, not_found, unavailable, manual or already_verified. */
export async function remoteCheckOwnership(assetId: string): Promise<string> {
  return must(await supabase().rpc('check_asset_ownership', { p_asset: assetId })) as unknown as string;
}

export async function remoteReset(): Promise<void> {
  must(await supabase().rpc('reset_demo'));
}
