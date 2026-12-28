#!/usr/bin/env node
/**
 * Sets up a Supabase project for the portal, in one run:
 *   1. applies supabase/schema.sql (tables, row level security, audit chain, scan gate);
 *   2. loads the fictional demo dataset and restores the demo clients;
 *   3. creates the demo sign-ins (password Demo@2026, no real data behind them);
 *   4. invites PORTAL_OWNER_EMAIL as the first real platform administrator;
 *   5. sets the sign-in redirect addresses;
 *   6. writes the public VITE_ settings to .env.local for the build.
 *
 * Reads from .env.local (git-ignored): SUPABASE_ACCESS_TOKEN, SUPABASE_PROJECT_REF, and optionally
 * PORTAL_OWNER_EMAIL and PORTAL_URL. Secrets are never printed or written anywhere else.
 * Safe to run again; a re-run refreshes the demo data and leaves real clients alone.
 *
 *   node scripts/supabase-setup.mjs            full setup
 *   node scripts/supabase-setup.mjs --check    only test the token and project
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { demoPeople, loadSeed, snapshotSql } from './lib/seed-sql.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ENV_FILE = `${ROOT}.env.local`;
const DEMO_PASSWORD = 'Demo@2026';

function readEnv() {
  if (!existsSync(ENV_FILE)) return {};
  return Object.fromEntries(readFileSync(ENV_FILE, 'utf8').split(/\r?\n/).map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]));
}
/** Updates or adds keys in .env.local without touching the other lines. */
function writeEnv(values) {
  let text = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8') : '';
  for (const [k, v] of Object.entries(values)) {
    const line = `${k}=${v}`;
    text = new RegExp(`^${k}=.*$`, 'm').test(text) ? text.replace(new RegExp(`^${k}=.*$`, 'm'), line) : `${text.replace(/\s*$/, '')}\n${line}\n`;
  }
  writeFileSync(ENV_FILE, text.replace(/^\n/, ''));
}

const env = { ...readEnv(), ...process.env };
const TOKEN = env.SUPABASE_ACCESS_TOKEN;
const REF = env.SUPABASE_PROJECT_REF;
if (!TOKEN || !REF) {
  console.error('Missing SUPABASE_ACCESS_TOKEN or SUPABASE_PROJECT_REF in portal-app/.env.local. See docs/SUPABASE.md.');
  process.exit(1);
}
if (!/^[a-z0-9]{20}$/.test(REF)) { console.error('SUPABASE_PROJECT_REF should be the 20-letter project id from the dashboard URL.'); process.exit(1); }
const API = `https://api.supabase.com/v1/projects/${REF}`;
const URL_ = `https://${REF}.supabase.co`;
const PORTAL_URL = (env.PORTAL_URL || 'https://aisecurities-tech.github.io/portal/').replace(/\/?$/, '/');

async function call(url, init = {}, label = url) {
  let res;
  for (let attempt = 1; ; attempt++) {
    try { res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...init.headers } }); break; } catch (e) {
      // Network drops happen; every step is safe to repeat.
      if (attempt === 4) throw new Error(`${label} failed: could not reach Supabase (${e.cause?.code ?? e.message})`);
      await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
  const body = await res.text();
  if (!res.ok) {
    const err = new Error(`${label} failed (${res.status}): ${body.slice(0, 400)}`);
    err.status = res.status; err.body = body;
    throw err;
  }
  return body ? JSON.parse(body) : null;
}
const mgmt = (path, init, label) => call(`${API}${path}`, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, ...(init?.headers ?? {}) } }, label);
const sql = (query, label = 'SQL') => mgmt('/database/query', { method: 'POST', body: JSON.stringify({ query }) }, label);

async function main() {
  const step = (n, t) => console.log(`\n${n}. ${t}`);

  step(1, 'Checking the project');
  const project = await mgmt('', {}, 'Reading the project');
  console.log(`   ${project.name} (${project.region}), status ${project.status}`);
  if (project.status !== 'ACTIVE_HEALTHY') console.log('   The project is not fully up yet. If a step fails, wait a minute and run this again.');
  const keys = await mgmt('/api-keys?reveal=true', {}, 'Reading the API keys');
  const pick = (...names) => keys.find((k) => names.includes(k.name) || names.includes(k.type))?.api_key;
  const publicKey = pick('anon', 'publishable');
  const serviceKey = pick('service_role', 'secret');
  if (!publicKey || !serviceKey) throw new Error('Could not find the project API keys.');
  console.log('   API keys found (not shown).');
  if (process.argv.includes('--check')) return;

  step(2, 'Applying supabase/schema.sql');
  await sql(readFileSync(`${ROOT}supabase/schema.sql`, 'utf8'), 'Applying the schema');
  console.log('   Tables, row level security, audit chain and scan gate are in place.');

  step(3, 'Loading the demo dataset');
  const S = await loadSeed();
  const snap = snapshotSql(S);
  await sql(snap.sql, 'Loading the demo snapshot');
  await sql('select public._reset_demo();', 'Restoring the demo clients');
  const [counts] = await sql(`select (select count(*) from public.findings) findings, (select count(*) from public.assets) assets, (select count(*) from public.reports) reports, (select count(*) from public.audit_log) audit`);
  console.log(`   ${snap.count} snapshot rows. Live: ${counts.findings} findings, ${counts.assets} assets, ${counts.reports} reports, ${counts.audit} audit entries.`);

  step(4, 'Creating the demo sign-ins');
  const admin = (path, init) => call(`${URL_}/auth/v1${path}`, { ...init, headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, ...(init?.headers ?? {}) } }, `Auth ${path}`);
  const idOf = async (email) => (await sql(`select id from auth.users where email = '${email.replace(/'/g, "''")}'`))[0]?.id;
  for (const p of demoPeople(S)) {
    let id = await idOf(p.email);
    if (id) await admin(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify({ password: DEMO_PASSWORD, email_confirm: true }) });
    else id = (await admin('/admin/users', { method: 'POST', body: JSON.stringify({ email: p.email, password: DEMO_PASSWORD, email_confirm: true, user_metadata: { name: p.name } }) })).id;
    await sql(`update public.profiles set name = '${p.name.replace(/'/g, "''")}', role = '${p.role}', client_id = ${p.clientId ? `'${p.clientId}'` : 'null'}, is_demo = true, status = 'active' where id = '${id}'`);
    console.log(`   ${p.email.padEnd(34)} ${p.role}`);
  }

  step(5, 'Inviting the platform owner');
  const owner = (env.PORTAL_OWNER_EMAIL || '').trim().toLowerCase();
  if (!owner) console.log('   PORTAL_OWNER_EMAIL is not set, so no owner was invited. Add it to .env.local and run this again.');
  else {
    await sql(`insert into public.invitations (email, name, role) values ('${owner.replace(/'/g, "''")}', 'Platform owner', 'super_admin')
               on conflict (email) do update set role = 'super_admin', client_id = null;
               update public.profiles set role = 'super_admin', client_id = null, is_demo = false where email = '${owner.replace(/'/g, "''")}';`);
    if (await idOf(owner)) console.log('   Your account already exists and is a platform administrator.');
    else {
      try {
        await admin(`/invite?redirect_to=${encodeURIComponent(`${PORTAL_URL}reset-password`)}`, { method: 'POST', body: JSON.stringify({ email: owner }) });
        console.log('   Invitation email sent. Open it to choose your password. You can also sign in with Google once it is switched on.');
      } catch (e) {
        console.log(`   The invitation email could not be sent (${e.status}). You can still sign in with Google, or use "Forgot password" on the sign-in page.`);
      }
    }
  }

  step(6, 'Sign-in redirect addresses');
  try {
    await mgmt('/config/auth', { method: 'PATCH', body: JSON.stringify({ site_url: PORTAL_URL, uri_allow_list: [`${PORTAL_URL}**`, 'http://localhost:4400/**', 'http://localhost:5173/**'].join(',') }) }, 'Updating auth settings');
    console.log(`   Site address ${PORTAL_URL}, plus localhost for testing.`);
  } catch (e) {
    console.log(`   Could not update them automatically (${e.status}). Set them under Authentication > URL Configuration.`);
  }

  step(7, 'Writing the public settings to .env.local');
  writeEnv({ VITE_AUTH_MODE: 'supabase', VITE_SUPABASE_URL: URL_, VITE_SUPABASE_ANON_KEY: publicKey });
  console.log('   VITE_AUTH_MODE, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY saved. Run "npm run dev" to try it.');
  console.log('\nDone.');
}

main().catch((e) => {
  // Error text can include response bodies but never the token, which is only sent in a header.
  console.error(`\nSetup stopped: ${e.message}`);
  process.exit(1);
});
