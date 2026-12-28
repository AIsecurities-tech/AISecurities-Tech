-- AISecurities-Tech portal: database schema for Supabase (Postgres).
--
-- Safe to run again: every object is created with "if not exists" or "or replace".
-- Applied by scripts/supabase-setup.mjs, or paste it into the Supabase SQL editor.
--
-- Design
--   * Each business record is one row: id, client_id, and the record itself as JSON (data), shaped
--     exactly like the TypeScript model in src/data/types.ts.
--   * Row level security decides who sees what. Staff see every client; client users see only
--     their own organisation. People who signed up but were not invited see nothing.
--   * Rules that matter for safety run in the database, not only in the browser: the scan gate
--     (kill switch, ownership proof, signed scope), what a client may change on a finding, and the
--     audit log, which is append-only and hash-chained per client.

-- ---------------------------------------------------------------- tables

create table if not exists public.clients (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null,
  role text not null default 'pending'
    check (role in ('pending', 'super_admin', 'security_lead', 'security_analyst', 'auditor', 'client_admin', 'client_viewer')),
  client_id text references public.clients (id),
  is_demo boolean not null default false,
  status text not null default 'active' check (status in ('active', 'disabled')),
  created_at timestamptz not null default now(),
  last_active timestamptz,
  constraint client_roles_have_client check (role not in ('client_admin', 'client_viewer') or client_id is not null)
);

create table if not exists public.invitations (
  email text primary key,
  name text not null,
  role text not null check (role in ('super_admin', 'security_lead', 'security_analyst', 'auditor', 'client_admin', 'client_viewer')),
  client_id text references public.clients (id),
  invited_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);

do $$
declare t text;
begin
  foreach t in array array['assets', 'findings', 'scans', 'scopes', 'requests', 'reports', 'schedules', 'ai_runs'] loop
    execute format('create table if not exists public.%I (
      id text primary key,
      client_id text not null references public.clients (id),
      data jsonb not null,
      updated_at timestamptz not null default now()
    )', t);
    execute format('create index if not exists %I on public.%I (client_id)', t || '_client_idx', t);
  end loop;
end $$;

create table if not exists public.integrations (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- client_id null = the platform chain (staff-only events such as the global kill switch).
create table if not exists public.audit_log (
  id bigserial primary key,
  client_id text references public.clients (id),
  at text not null,
  actor text not null,
  actor_id uuid,
  action text not null,
  target text not null,
  prev text not null,
  hash text not null
);
create index if not exists audit_log_client_idx on public.audit_log (client_id, id);

-- The demo dataset, kept so it can be restored. Never readable through the API.
create table if not exists public.demo_snapshot (
  tbl text not null,
  id text not null,
  client_id text,
  data jsonb not null,
  primary key (tbl, id)
);

-- ---------------------------------------------------------------- who is asking

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select role from profiles where id = auth.uid() and status = 'active'), 'none')
$$;

create or replace function public.my_client() returns text
language sql stable security definer set search_path = public as $$
  select client_id from profiles where id = auth.uid()
$$;

create or replace function public.i_am_demo() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_demo from profiles where id = auth.uid()), false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable as $$ select public.my_role() in ('super_admin', 'security_lead', 'security_analyst', 'auditor') $$;

create or replace function public.is_staff_writer() returns boolean
language sql stable as $$ select public.my_role() in ('super_admin', 'security_lead', 'security_analyst') $$;

create or replace function public.can_read(cid text) returns boolean
language sql stable as $$
  select public.is_staff() or (cid is not null and cid = public.my_client() and public.my_role() in ('client_admin', 'client_viewer'))
$$;

create or replace function public.can_write(cid text) returns boolean
language sql stable as $$
  select public.is_staff_writer() or (cid is not null and cid = public.my_client() and public.my_role() = 'client_admin')
$$;

-- ---------------------------------------------------------------- row level security

alter table public.clients enable row level security;
alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.integrations enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_log enable row level security;
alter table public.demo_snapshot enable row level security;

drop policy if exists clients_read on public.clients;
create policy clients_read on public.clients for select to authenticated using (public.can_read(id));
drop policy if exists clients_write on public.clients;
create policy clients_write on public.clients for update to authenticated using (public.my_role() in ('super_admin', 'security_lead')) with check (true);

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff() or (public.my_role() = 'client_admin' and client_id = public.my_client()));

drop policy if exists invitations_read on public.invitations;
create policy invitations_read on public.invitations for select to authenticated
  using (public.is_staff() or (public.my_role() = 'client_admin' and client_id = public.my_client()));

drop policy if exists integrations_read on public.integrations;
create policy integrations_read on public.integrations for select to authenticated using (public.my_role() <> 'none' and public.my_role() <> 'pending');
drop policy if exists integrations_write on public.integrations;
create policy integrations_write on public.integrations for update to authenticated using (public.is_staff_writer()) with check (public.is_staff_writer());

drop policy if exists settings_read on public.platform_settings;
create policy settings_read on public.platform_settings for select to authenticated using (public.my_role() not in ('none', 'pending'));
drop policy if exists settings_insert on public.platform_settings;
create policy settings_insert on public.platform_settings for insert to authenticated with check (public.my_role() in ('super_admin', 'security_lead'));
drop policy if exists settings_update on public.platform_settings;
create policy settings_update on public.platform_settings for update to authenticated
  using (public.my_role() in ('super_admin', 'security_lead')) with check (public.my_role() in ('super_admin', 'security_lead'));

drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated
  using ((client_id is null and public.is_staff()) or (client_id is not null and public.can_read(client_id)));
-- No insert, update or delete policies on audit_log: rows are written only by append_audit().

do $$
declare t text;
begin
  foreach t in array array['assets', 'findings', 'scans', 'scopes', 'requests', 'reports', 'schedules', 'ai_runs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_update', t);
  end loop;
  -- Records clients may create and change in their own organisation.
  foreach t in array array['assets', 'findings', 'scans', 'requests', 'schedules'] loop
    execute format('create policy %I on public.%I for select to authenticated using (public.can_read(client_id))', t || '_read', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.can_write(client_id))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.can_write(client_id)) with check (public.can_write(client_id))', t || '_update', t);
  end loop;
  -- Records only staff create and change.
  foreach t in array array['scopes', 'reports', 'ai_runs'] loop
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_staff_writer())', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_staff_writer()) with check (public.is_staff_writer())', t || '_update', t);
  end loop;
  execute 'create policy scopes_read on public.scopes for select to authenticated using (public.can_read(client_id))';
  execute 'create policy ai_runs_read on public.ai_runs for select to authenticated using (public.can_read(client_id))';
  -- Clients see only published reports; drafts stay with staff until a lead publishes them.
  execute $p$create policy reports_read on public.reports for select to authenticated
    using (public.can_read(client_id) and (public.is_staff() or data->>'status' = 'published'))$p$;
end $$;

grant select, insert, update on public.assets, public.findings, public.scans, public.scopes, public.requests, public.reports,
  public.schedules, public.ai_runs, public.integrations, public.platform_settings, public.clients to authenticated;
grant select on public.profiles, public.invitations, public.audit_log to authenticated;
revoke all on public.demo_snapshot from anon, authenticated;
revoke insert, update, delete, truncate on public.audit_log from anon, authenticated;

-- ---------------------------------------------------------------- record integrity

-- Keeps the JSON copy of id and clientId equal to the row's columns and stamps updated_at.
create or replace function public.sync_record() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and (new.id <> old.id or new.client_id <> old.client_id) then
    raise exception 'A record cannot move to another id or client.' using errcode = '42501';
  end if;
  new.data := new.data || jsonb_build_object('id', new.id, 'clientId', new.client_id);
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['assets', 'findings', 'scans', 'scopes', 'requests', 'reports', 'schedules', 'ai_runs'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_sync', t);
    execute format('create trigger %I before insert or update on public.%I for each row execute function public.sync_record()', t || '_sync', t);
  end loop;
end $$;

-- Clients may move a finding through their part of the workflow and comment on it; analysts own the rest.
create or replace function public.guard_finding() returns trigger
language plpgsql as $$
declare
  client_keys text[] := array['status', 'comments', 'acceptance', 'owner', 'id', 'clientId'];
begin
  if public.is_staff_writer() or auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then raise exception 'Only the security team can add findings.' using errcode = '42501'; end if;
  if (old.data - client_keys) is distinct from (new.data - client_keys) then
    raise exception 'You can change the status, owner, comments and risk acceptance of a finding. The security team changes the rest.' using errcode = '42501';
  end if;
  if new.data->>'status' is distinct from old.data->>'status'
     and new.data->>'status' not in ('in_remediation', 'fix_submitted', 'retest_requested', 'risk_accepted') then
    raise exception 'Only the security team can mark a finding as %.', replace(new.data->>'status', '_', ' ') using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists findings_guard on public.findings;
create trigger findings_guard before insert or update on public.findings for each row execute function public.guard_finding();

-- Ownership is proven by the platform (DNS, file or cloud role) or approved by staff, never self-declared.
create or replace function public.guard_asset() returns trigger
language plpgsql as $$
begin
  if public.is_staff_writer() or auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    new.data := new.data || '{"state": "pending"}'::jsonb;
  elsif new.data->>'state' is distinct from old.data->>'state' and coalesce(current_setting('app.ownership_check', true), '') <> 'on' then
    raise exception 'Ownership is confirmed by the verification check, not set by hand.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists assets_guard on public.assets;
create trigger assets_guard before insert or update on public.assets for each row execute function public.guard_asset();

-- The scan gate: nothing is queued while a kill switch is on, before ownership is proven,
-- or outside the signed scope (only the passive quick check may run outside it).
create or replace function public.gate_scan() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  a public.assets;
  kill_global boolean;
  kill_clients jsonb;
begin
  if coalesce(current_setting('app.demo_reset', true), '') = 'on' then return new; end if;
  if tg_op = 'UPDATE' then
    if not public.is_staff_writer() then raise exception 'Only the security team can change a scan.' using errcode = '42501'; end if;
    return new;
  end if;
  select * into a from public.assets where id = new.data->>'assetId';
  if not found or a.client_id <> new.client_id then raise exception 'Asset not found.' using errcode = 'P0001'; end if;
  select coalesce((select value from public.platform_settings where key = 'kill_global'), 'false'::jsonb) = 'true'::jsonb into kill_global;
  select coalesce((select value from public.platform_settings where key = 'kill_clients'), '[]'::jsonb) into kill_clients;
  if kill_global or kill_clients ? new.client_id then raise exception 'The kill switch is on. Testing is stopped.' using errcode = 'P0001'; end if;
  if a.data->>'state' = 'pending' then raise exception 'Ownership is not verified for this asset yet.' using errcode = 'P0001'; end if;
  if new.data->>'profile' <> 'quick' and not exists (
    select 1 from public.scopes s where s.client_id = new.client_id and s.data->>'status' = 'signed' and s.data->'assetIds' ? a.id
  ) then
    raise exception 'This asset is not in the signed scope. Only the passive quick check is allowed.' using errcode = 'P0001';
  end if;
  new.data := new.data || jsonb_build_object('status', 'queued', 'progress', 0, 'findings', 0,
    'requestedBy', coalesce((select name from public.profiles where id = auth.uid()), new.data->>'requestedBy'));
  return new;
end $$;
drop trigger if exists scans_gate on public.scans;
create trigger scans_gate before insert or update on public.scans for each row execute function public.gate_scan();

-- ---------------------------------------------------------------- audit log

create or replace function public.audit_hash(prev text, at text, actor text, action text, target text) returns text
language sql immutable as $$
  select encode(sha256(convert_to(prev || '|' || at || '|' || actor || '|' || action || '|' || target, 'UTF8')), 'hex')
$$;

create or replace function public._append_audit(p_client text, p_actor text, p_actor_id uuid, p_action text, p_target text, p_at text default null)
returns public.audit_log
language plpgsql security definer set search_path = public as $$
declare
  v_prev text;
  v_at text := coalesce(p_at, to_char(clock_timestamp() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
  row public.audit_log;
begin
  -- One writer per chain at a time, so two events can never claim the same predecessor.
  perform pg_advisory_xact_lock(hashtext('audit:' || coalesce(p_client, 'platform')));
  select hash into v_prev from public.audit_log where client_id is not distinct from p_client order by id desc limit 1;
  v_prev := coalesce(v_prev, repeat('0', 64));
  insert into public.audit_log (client_id, at, actor, actor_id, action, target, prev, hash)
  values (p_client, v_at, p_actor, p_actor_id, p_action, p_target, v_prev, public.audit_hash(v_prev, v_at, p_actor, p_action, p_target))
  returning * into row;
  return row;
end $$;

-- Called by the app after each change. The actor and time come from the server, not the browser.
create or replace function public.append_audit(p_action text, p_target text, p_client text default null)
returns public.audit_log
language plpgsql security definer set search_path = public as $$
declare me public.profiles;
begin
  select * into me from public.profiles where id = auth.uid() and status = 'active';
  if not found or me.role = 'pending' then raise exception 'Not allowed.' using errcode = '42501'; end if;
  if p_client is null and me.role not in ('super_admin', 'security_lead', 'security_analyst', 'auditor') then
    raise exception 'Not allowed.' using errcode = '42501';
  end if;
  if p_client is not null and not public.can_read(p_client) then raise exception 'Not allowed.' using errcode = '42501'; end if;
  if length(p_action) > 80 or length(p_target) > 200 then raise exception 'Audit entry too long.' using errcode = '22001'; end if;
  return public._append_audit(p_client, me.name, me.id, p_action, p_target);
end $$;

create or replace function public.audit_is_append_only() returns trigger
language plpgsql as $$
begin
  if coalesce(current_setting('app.demo_reset', true), '') = 'on' then return coalesce(new, old); end if;
  raise exception 'The audit log is append-only.' using errcode = '42501';
end $$;
drop trigger if exists audit_append_only on public.audit_log;
create trigger audit_append_only before update or delete on public.audit_log for each row execute function public.audit_is_append_only();

-- ---------------------------------------------------------------- people

-- New sign-ins get a profile. Invited emails get the invited role; everyone else waits for approval.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare inv public.invitations;
begin
  select * into inv from public.invitations where email = lower(new.email);
  insert into public.profiles (id, email, name, role, client_id)
  values (new.id, lower(new.email),
          coalesce(inv.name, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
          coalesce(inv.role, 'pending'), inv.client_id)
  on conflict (id) do nothing;
  if found and inv.email is not null then update public.invitations set accepted_at = now() where email = inv.email; end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Invites someone, or approves a person who already signed in and is waiting.
-- Demo accounts cannot invite, so nobody can use the public demo to give themselves access.
create or replace function public.invite_user(p_email text, p_name text, p_role text, p_client text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare
  me public.profiles;
  v_email text := lower(trim(p_email));
begin
  select * into me from public.profiles where id = auth.uid() and status = 'active';
  if not found or me.role not in ('super_admin', 'client_admin') then raise exception 'Only administrators can invite people.' using errcode = '42501'; end if;
  if me.is_demo then raise exception 'Invitations are turned off for demo accounts.' using errcode = '42501'; end if;
  if v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then raise exception 'Enter a valid email address.' using errcode = '22023'; end if;
  if me.role = 'client_admin' and (p_role not in ('client_admin', 'client_viewer') or p_client is distinct from me.client_id) then
    raise exception 'You can invite people to your own organisation only.' using errcode = '42501';
  end if;
  if p_role in ('client_admin', 'client_viewer') and p_client is null then raise exception 'Choose the client organisation.' using errcode = '22023'; end if;
  if p_role not in ('client_admin', 'client_viewer') then p_client := null; end if;

  update public.profiles set role = p_role, client_id = p_client, name = coalesce(nullif(trim(p_name), ''), name)
   where email = v_email and role = 'pending';
  if found then
    perform public._append_audit(p_client, me.name, me.id, 'user.approved', v_email);
    return 'approved';
  end if;
  if exists (select 1 from public.profiles where email = v_email) then raise exception 'This person already has access.' using errcode = '23505'; end if;
  insert into public.invitations (email, name, role, client_id, invited_by) values (v_email, trim(p_name), p_role, p_client, me.id)
  on conflict (email) do update set name = excluded.name, role = excluded.role, client_id = excluded.client_id, invited_by = excluded.invited_by, accepted_at = null;
  perform public._append_audit(p_client, me.name, me.id, 'user.invited', v_email);
  return 'invited';
end $$;

-- Whether each visible person has an authenticator app, for the Users page. Reads auth.mfa_factors,
-- which the API cannot see directly.
create or replace function public.user_mfa_status() returns table (id uuid, mfa boolean)
language sql stable security definer set search_path = public as $$
  select p.id, exists (select 1 from auth.mfa_factors f where f.user_id = p.id and f.status::text = 'verified')
    from public.profiles p
   where p.id = auth.uid() or public.is_staff() or (public.my_role() = 'client_admin' and p.client_id = public.my_client())
$$;

-- ---------------------------------------------------------------- ownership check

-- Looks for the TXT record _aisecurities.<domain> = aisecurities-verify=<token> through DNS over HTTPS.
-- Needs the "http" extension (Database > Extensions in Supabase). Without it, staff approve by hand.
create or replace function public.check_asset_ownership(p_asset text)
returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  a public.assets;
  host text;
  token text;
  body text;
begin
  select * into a from public.assets where id = p_asset;
  if not found or not public.can_write(a.client_id) then raise exception 'Asset not found.' using errcode = 'P0001'; end if;
  if a.data->>'state' <> 'pending' then return 'already_verified'; end if;
  if a.data->>'method' not in ('dns', 'file') then return 'manual'; end if;
  host := regexp_replace(regexp_replace(a.data->>'target', '^https?://', ''), '[/:].*$', '');
  token := 'aisecurities-verify=' || lower(a.id) || '7f3a9c2e';
  begin
    execute 'select content from extensions.http_get($1)'
      into body using 'https://cloudflare-dns.com/dns-query?type=TXT&name=_aisecurities.' || host;
  exception when others then
    return 'unavailable';
  end;
  if position(token in coalesce(body, '')) = 0 then return 'not_found'; end if;
  perform set_config('app.ownership_check', 'on', true);
  update public.assets set data = data || '{"state": "verified"}'::jsonb where id = a.id;
  perform public._append_audit(a.client_id, coalesce((select name from profiles where id = auth.uid()), 'System'), auth.uid(), 'asset.ownership_verified', a.id);
  return 'verified';
end $$;

-- ---------------------------------------------------------------- demo reset

-- Restores the demo clients to the snapshot. Real clients (ids not in the snapshot) are never touched.
create or replace function public._reset_demo() returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  t text;
  ev public.demo_snapshot;
begin
  perform set_config('app.demo_reset', 'on', true);
  delete from public.audit_log where client_id in (select id from public.demo_snapshot where tbl = 'clients');
  foreach t in array array['ai_runs', 'schedules', 'reports', 'requests', 'scopes', 'scans', 'findings', 'assets'] loop
    execute format('delete from public.%I where client_id in (select id from public.demo_snapshot where tbl = ''clients'')', t);
  end loop;
  insert into public.clients (id, data) select id, data from public.demo_snapshot where tbl = 'clients'
    on conflict (id) do update set data = excluded.data, updated_at = now();
  foreach t in array array['assets', 'findings', 'scans', 'scopes', 'requests', 'reports', 'schedules', 'ai_runs'] loop
    execute format('insert into public.%I (id, client_id, data) select id, client_id, data from public.demo_snapshot where tbl = %L', t, t);
  end loop;
  insert into public.integrations (id, data) select id, data from public.demo_snapshot where tbl = 'integrations'
    on conflict (id) do update set data = excluded.data, updated_at = now();
  insert into public.platform_settings (key, value) values ('kill_global', 'false'), ('kill_clients', '[]'), ('ai_provider_roles', '{}')
    on conflict (key) do update set value = excluded.value, updated_at = now();
  -- Replays the demo audit history so each demo client's chain starts intact.
  for ev in select * from public.demo_snapshot where tbl = 'audit' order by (data->>'seq')::int loop
    perform public._append_audit(ev.client_id, ev.data->>'actor', null, ev.data->>'action', ev.data->>'target', ev.data->>'at');
  end loop;
  -- Demo sign-ins: restore the shared password and remove any second factor a visitor added.
  begin
    update auth.users set encrypted_password = crypt('Demo@2026', gen_salt('bf'))
     where id in (select id from public.profiles where is_demo);
    delete from auth.mfa_factors where user_id in (select id from public.profiles where is_demo);
  exception when others then
    raise notice 'Demo sign-ins were not reset: %', sqlerrm;
  end;
end $$;

create or replace function public.reset_demo() returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() <> 'super_admin' then raise exception 'Only a platform administrator can reset the demo.' using errcode = '42501'; end if;
  perform public._reset_demo();
end $$;

-- Internal functions are not callable through the API.
revoke execute on function public._append_audit(text, text, uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public._reset_demo() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.append_audit(text, text, text) from public, anon;
revoke execute on function public.invite_user(text, text, text, text) from public, anon;
revoke execute on function public.check_asset_ownership(text) from public, anon;
revoke execute on function public.reset_demo() from public, anon;
revoke execute on function public.user_mfa_status() from public, anon;
grant execute on function public.append_audit(text, text, text), public.invite_user(text, text, text, text),
  public.check_asset_ownership(text), public.reset_demo(), public.user_mfa_status() to authenticated;

-- Nightly reset of the demo at 02:00 India time (20:30 UTC), if pg_cron is available.
do $$
begin
  create extension if not exists pg_cron with schema pg_catalog;
  perform cron.unschedule(jobid) from cron.job where jobname = 'portal-demo-reset';
  perform cron.schedule('portal-demo-reset', '30 20 * * *', 'select public._reset_demo()');
exception when others then
  raise notice 'pg_cron is not available, so the demo will not reset nightly: %', sqlerrm;
end $$;
