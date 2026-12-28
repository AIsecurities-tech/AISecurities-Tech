/**
 * Turns the TypeScript demo dataset (src/data/seed.ts) into SQL for public.demo_snapshot, so the
 * database and the in-browser demo always hold the same fictional data.
 */
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** Loads src/data/seed.ts through Vite, which understands TypeScript and the app's imports. */
export async function loadSeed() {
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    return await vite.ssrLoadModule('/src/data/seed.ts');
  } finally {
    await vite.close();
  }
}

const lit = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const json = (v) => `${lit(JSON.stringify(v))}::jsonb`;

/** Demo sign-ins: every seeded person, with the role key the database uses. */
export function demoPeople(S) {
  const key = { 'Platform administrator': 'super_admin', 'Security lead': 'security_lead', 'Security analyst': 'security_analyst', Auditor: 'auditor', 'Client administrator': 'client_admin', 'Client viewer': 'client_viewer' };
  return S.USERS.map((u) => ({ email: u.email, name: u.name, role: key[u.role], clientId: u.clientId ?? null }));
}

/** SQL that replaces the snapshot with the current seed. Run _reset_demo() afterwards to apply it. */
export function snapshotSql(S) {
  const rows = [];
  const push = (tbl, id, clientId, data) => rows.push(`(${lit(tbl)}, ${lit(id)}, ${lit(clientId)}, ${json(data)})`);
  S.CLIENTS.forEach((c) => push('clients', c.id, c.id, c));
  const sets = { assets: S.ASSETS, findings: S.FINDINGS, scans: S.SCANS, scopes: S.SCOPES, requests: S.REQUESTS, reports: S.REPORTS, schedules: S.SCHEDULES, ai_runs: S.AI_RUNS };
  for (const [tbl, list] of Object.entries(sets)) list.forEach((r) => push(tbl, r.id, r.clientId, r));
  S.INTEGRATIONS.forEach((r) => push('integrations', r.id, null, r));
  S.buildAudit().forEach((e, i) => push('audit', `e${i + 1}`, e.clientId, { seq: i + 1, at: e.at, actor: e.actor, action: e.action, target: e.target }));
  const chunks = [];
  for (let i = 0; i < rows.length; i += 200) chunks.push(`insert into public.demo_snapshot (tbl, id, client_id, data) values\n${rows.slice(i, i + 200).join(',\n')};`);
  return { sql: `delete from public.demo_snapshot;\n${chunks.join('\n')}`, count: rows.length };
}
