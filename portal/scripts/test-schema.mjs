// Tests supabase/schema.sql on PGlite (Postgres in WebAssembly), with a small stand-in for Supabase's
// auth schema. Checks who can read and change what, the scan gate, the audit chain and the demo reset.
//   npm run test:db
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const APP = fileURLToPath(new URL('..', import.meta.url)).replace(/[\/]$/, '');
const { loadSeed, snapshotSql, demoPeople } = await import(pathToFileURL(`${APP}/scripts/lib/seed-sql.mjs`).href);
const db = new PGlite({ extensions: { pgcrypto } });
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log(`  ok   ${name}`); } else { fail++; console.log(`  FAIL ${name} ${extra}`); } };
const q = async (s, p) => (await db.query(s, p)).rows;
const refused = async (s, p) => { try { await db.query(s, p); return null; } catch (e) { return e.message; } };

await db.exec(`
  create extension if not exists pgcrypto;
  create role anon nologin; create role authenticated nologin;
  create schema auth; create schema extensions;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}', encrypted_password text);
  create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid, status text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth, extensions to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`);
const schema = readFileSync(`${APP}/supabase/schema.sql`, 'utf8');
await db.exec(schema);
await db.exec(schema); // must be safe to run again
ok('schema applies twice', true);

const S = await loadSeed();
const snap = snapshotSql(S);
await db.exec(snap.sql);
await db.exec('select public._reset_demo();');
const [c] = await q(`select (select count(*)::int from findings) f, (select count(*)::int from assets) a, (select count(*)::int from audit_log) au, (select count(*)::int from reports) r`);
ok(`demo data restored (${c.f} findings, ${c.a} assets, ${c.r} reports, ${c.au} audit)`, c.f === S.FINDINGS.length && c.a === S.ASSETS.length && c.au === S.buildAudit().length);

// People: the demo set plus a real owner and a stranger who signed in without an invitation.
const ids = {};
for (const p of demoPeople(S)) {
  const [u] = await q(`insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id`, [p.email, { name: p.name }]);
  ids[p.email] = u.id;
  await q(`update profiles set name=$1, role=$2, client_id=$3, is_demo=true where id=$4`, [p.name, p.role, p.clientId, u.id]);
}
await q(`insert into invitations (email, name, role) values ('owner@example.com', 'Owner', 'super_admin')`);
const [own] = await q(`insert into auth.users (email) values ('Owner@Example.com') returning id`);
const [stranger] = await q(`insert into auth.users (email, raw_user_meta_data) values ('stranger@example.com', '{"full_name":"Stranger"}') returning id`);
const [ownP] = await q(`select role, is_demo from profiles where id=$1`, [own.id]);
ok('invited email gets its role on first sign-in', ownP.role === 'super_admin' && ownP.is_demo === false);
const [strP] = await q(`select role from profiles where id=$1`, [stranger.id]);
ok('uninvited person waits for approval', strP.role === 'pending');

const as = async (uid) => { await db.exec('reset role'); await q(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? '']); await db.exec(`set role ${uid ? 'authenticated' : 'anon'}`); };
const root = async () => { await db.exec('reset role'); await q(`select set_config('request.jwt.claim.sub', '', false)`); };
const A = { admin: ids['admin@demo.aisecurities.tech'], analyst: ids['analyst@demo.aisecurities.tech'], client: ids['client@demo.aisecurities.tech'], viewer: ids['viewer@demo.aisecurities.tech'], auditor: ids['auditor@demo.aisecurities.tech'] };

console.log('\nread access');
await as(A.client);
const cf = await q(`select client_id from findings`);
ok('client sees only its own findings', cf.length > 0 && cf.every((r) => r.client_id === 'c1'), `${cf.length}`);
const cr = await q(`select data->>'status' s from reports`);
ok('client sees only published reports', cr.every((r) => r.s === 'published'));
ok('client sees only its own organisation', (await q(`select id from clients`)).map((r) => r.id).join() === 'c1');
ok('client cannot read the demo snapshot', !!(await refused(`select * from demo_snapshot`)));
await as(A.analyst);
ok('staff see every client', (await q(`select distinct client_id from findings`)).length === 4);
await as(stranger.id);
ok('pending person sees nothing', (await q(`select id from findings`)).length === 0 && (await q(`select id from clients`)).length === 0);
await as(null);
ok('anonymous visitor sees nothing', !!(await refused(`select id from findings`)) || (await q(`select id from findings`)).length === 0);

console.log('\nfinding rules');
await as(A.client);
const [f1] = await q(`select id, data from findings where client_id='c1' and data->>'status'='open' limit 1`);
ok('client can submit a fix', !(await refused(`update findings set data = data || '{"status":"fix_submitted"}' where id=$1`, [f1.id])));
ok('client can comment', !(await refused(`update findings set data = jsonb_set(data, '{comments}', data->'comments' || '[{"id":"x","body":"hi"}]') where id=$1`, [f1.id])));
const sev = await refused(`update findings set data = data || '{"severity":"low"}' where id=$1`, [f1.id]);
ok('client cannot change severity', !!sev && /security team/.test(sev), sev ?? '');
ok('client cannot mark fixed', !!(await refused(`update findings set data = data || '{"status":"fixed"}' where id=$1`, [f1.id])));
ok('client cannot add findings', !!(await refused(`insert into findings (id, client_id, data) values ('F-X', 'c1', '{}')`)));
const [f2] = await q(`select id from findings where client_id='c1' limit 1`); void f2;
await root();
const [other] = await q(`select id, data->>'status' s from findings where client_id='c2' and data->>'status'='open' limit 1`);
await as(A.client);
await q(`update findings set data = data || '{"status":"fix_submitted"}' where id=$1`, [other.id]);
await root();
ok("client cannot touch another client's finding", (await q(`select data->>'status' s from findings where id=$1`, [other.id]))[0].s === 'open');
await as(A.viewer);
await q(`update findings set data = data || '{"status":"in_remediation"}' where id=$1`, [f1.id]);
await root();
ok('viewer cannot change findings', (await q(`select data->>'status' s from findings where id=$1`, [f1.id]))[0].s === 'fix_submitted');
await as(A.client);
ok('record cannot move to another client', !!(await refused(`update findings set client_id='c2' where id=$1`, [f1.id])));

console.log('\nownership and scan gate');
await as(A.client);
await q(`insert into assets (id, client_id, data) values ('A-T1', 'c1', '{"target":"new.example.com","state":"verified","method":"dns","type":"domain"}')`);
ok('new client asset always starts pending', (await q(`select data->>'state' s from assets where id='A-T1'`))[0].s === 'pending');
ok('client cannot mark ownership by hand', !!(await refused(`update assets set data = data || '{"state":"verified"}' where id='A-T1'`)));
ok('ownership check reports unavailable without the http extension', (await q(`select check_asset_ownership('A-T1') r`))[0].r === 'unavailable');
const pend = await refused(`insert into scans (id, client_id, data) values ('J-T1', 'c1', '{"assetId":"A-T1","profile":"quick"}')`);
ok('scan refused before ownership is proven', /Ownership is not verified/.test(pend ?? ''), pend ?? '');
await root();
const scope = S.SCOPES.find((s) => s.clientId === 'c1');
const inScope = S.ASSETS.find((a) => a.clientId === 'c1' && scope.assetIds.includes(a.id) && a.state !== 'pending');
const outScope = S.ASSETS.find((a) => a.clientId === 'c1' && !scope.assetIds.includes(a.id) && a.state !== 'pending');
await as(A.client);
ok('scan allowed inside the signed scope', !(await refused(`insert into scans (id, client_id, data) values ('J-T2', 'c1', $1)`, [{ assetId: inScope.id, profile: 'blackbox', status: 'completed', requestedBy: 'Forged' }])));
const [j2] = await q(`select data from scans where id='J-T2'`);
ok('server sets scan status and requester', j2.data.status === 'queued' && j2.data.requestedBy === 'Priya Shah');
if (outScope) {
  const out = await refused(`insert into scans (id, client_id, data) values ('J-T3', 'c1', $1)`, [{ assetId: outScope.id, profile: 'blackbox' }]);
  ok('active scan refused outside the scope', /signed scope/.test(out ?? ''), out ?? '');
  ok('quick check allowed outside the scope', !(await refused(`insert into scans (id, client_id, data) values ('J-T4', 'c1', $1)`, [{ assetId: outScope.id, profile: 'quick' }])));
}
ok('client cannot switch the kill switch', !!(await refused(`update platform_settings set value='true' where key='kill_global'`)) || (await (async () => { await root(); return (await q(`select value from platform_settings where key='kill_global'`))[0].value === false; })()));
await as(A.admin);
await q(`update platform_settings set value='true' where key='kill_global'`);
await as(A.client);
const killed = await refused(`insert into scans (id, client_id, data) values ('J-T5', 'c1', $1)`, [{ assetId: inScope.id, profile: 'quick' }]);
ok('kill switch stops every scan', /kill switch/.test(killed ?? ''), killed ?? '');
await as(A.admin);
await q(`update platform_settings set value='false' where key='kill_global'`);
await q(`update platform_settings set value='["c1"]' where key='kill_clients'`);
await as(A.client);
ok('per-client kill switch stops that client', /kill switch/.test((await refused(`insert into scans (id, client_id, data) values ('J-T6', 'c1', $1)`, [{ assetId: inScope.id, profile: 'quick' }])) ?? ''));
await as(A.admin);
await q(`update platform_settings set value='[]' where key='kill_clients'`);

console.log('\naudit log');
await as(A.client);
ok('client can log for its own organisation', !(await refused(`select append_audit('finding.commented', 'F-1', 'c1')`)));
ok('client cannot log for another client', !!(await refused(`select append_audit('x', 'y', 'c2')`)));
ok('client cannot log platform events', !!(await refused(`select append_audit('x', 'y', null)`)));
ok('nobody can insert directly', !!(await refused(`insert into audit_log (client_id, at, actor, action, target, prev, hash) values ('c1','a','b','c','d','e','f')`)));
await as(A.admin);
ok('even admins cannot edit the log', !!(await refused(`update audit_log set actor='x'`)) );
ok('even admins cannot delete from the log', !!(await refused(`delete from audit_log`)));
await root();
ok('table owner cannot edit the log either', !!(await refused(`update audit_log set actor='x' where id=1`)));
const events = await q(`select * from audit_log order by id`);
const last = {};
let chainOk = true;
for (const e of events) {
  const key = e.client_id ?? 'platform';
  const prev = last[key] ?? '0'.repeat(64);
  const h = createHash('sha256').update(`${e.prev}|${e.at}|${e.actor}|${e.action}|${e.target}`).digest('hex');
  if (e.prev !== prev || h !== e.hash) { chainOk = false; console.log('   broken at', e.id); break; }
  last[key] = e.hash;
}
ok(`every chain verifies with the app's formula (${events.length} entries)`, chainOk);
ok('actor comes from the server', events.some((e) => e.action === 'finding.commented' && e.actor === 'Priya Shah'));

console.log('\npeople');
await as(A.admin);
ok('demo admin cannot invite', /demo accounts/.test((await refused(`select invite_user('x@example.com', 'X', 'super_admin')`)) ?? ''));
await as(own.id);
ok('real admin approves a waiting person', (await q(`select invite_user('stranger@example.com', 'Stranger', 'client_viewer', 'c2') r`))[0].r === 'approved');
await as(stranger.id);
ok('approved person now sees their client', (await q(`select distinct client_id from findings`)).map((r) => r.client_id).join() === 'c2');
await as(own.id);
ok('real admin invites someone new', (await q(`select invite_user('new@example.com', 'New', 'security_analyst') r`))[0].r === 'invited');
await as(A.client);
ok('client admin cannot invite staff', !!(await refused(`select invite_user('y@example.com', 'Y', 'super_admin')`)));
ok('client sees MFA status only for its people', (await q(`select * from user_mfa_status()`)).length === 2);

console.log('\nreset');
await as(A.analyst);
ok('analyst cannot reset the demo', !!(await refused(`select reset_demo()`)));
ok('internal reset is not callable', !!(await refused(`select _reset_demo()`)));
await root();
await q(`insert into clients (id, data) values ('real1', '{"name":"Real client"}')`);
await q(`insert into findings (id, client_id, data) values ('F-REAL', 'real1', '{"status":"open"}')`);
await as(A.admin);
ok('admin resets the demo', !(await refused(`select reset_demo()`)));
await root();
ok('reset removes demo changes', (await q(`select count(*)::int n from assets where id='A-T1'`))[0].n === 0);
ok('reset leaves real clients alone', (await q(`select count(*)::int n from findings where id='F-REAL'`))[0].n === 1);
const ev2 = await q(`select * from audit_log where client_id='c1' order by id`);
ok('demo chain starts fresh after reset', ev2[0].prev === '0'.repeat(64));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
