# Running the portal on Supabase

The portal works in two modes with the same screens:

| Mode | `VITE_AUTH_MODE` | Sign-in | Data |
|---|---|---|---|
| Demo | `mock` (default) | In the browser, not secure | Fictional, saved only in this browser |
| Database | `supabase` | Supabase Auth: email and password, Google, Microsoft, authenticator app | Postgres on Supabase, shared by everyone, protected by row level security |

Supabase's free plan is enough for a demo or a pilot. Hosting on GitHub Pages is free too.

## What the database enforces

These rules run in Postgres (`supabase/schema.sql`), so they hold even if someone calls the API without the app:

- **Client separation.** Client users read only their own organisation's rows. Staff read every client. People who signed in without an invitation see nothing until an administrator approves them.
- **Drafts stay internal.** Clients see only published reports.
- **Finding workflow.** Clients can comment, assign an owner, submit a fix, request a retest or accept a risk. Only the security team can add findings, change their details or mark them fixed.
- **Ownership proof.** A client's new asset always starts as "pending". Ownership is confirmed by the DNS check (`check_asset_ownership`, needs the `http` extension) or approved by staff, never set by hand.
- **Scan gate.** A scan is refused while a kill switch is on, before ownership is proven, or outside the signed scope (only the passive quick check may run outside it). The server also sets the scan's status and who requested it.
- **Audit log.** Append-only: no one can edit or delete entries through the API, including administrators. There is one SHA-256 hash chain per client plus one for platform events. The actor and time come from the server. **Audit log > Verify chain** checks every chain in the browser.
- **Demo safety.** The demo accounts cannot invite or approve people, so the public demo cannot be used to get real access. The four demo clients reset every night at 02:00 India time; the reset never touches other clients. It also restores the demo password and removes any second factor a visitor added.

`npm run test:db` checks all of this (49 checks) on a local Postgres (PGlite) before anything reaches your project.

## One-time setup

1. **Create the project.** At [supabase.com/dashboard](https://supabase.com/dashboard), select **New project**. Name it `aisecurities-portal`, choose a region close to your clients (for India, *South Asia (Mumbai)*), and set a database password. Save the password in your password manager; the setup does not need it.
2. **Create an access token.** At [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens), select **Generate new token**, name it `portal-setup`, and copy it. It is shown only once.
3. **Save the settings.** Create `portal-app/.env.local` (git-ignored) with:

   ```env
   SUPABASE_ACCESS_TOKEN=sbp_your_token
   SUPABASE_PROJECT_REF=your20letterprojectid
   PORTAL_OWNER_EMAIL=you@yourcompany.com
   PORTAL_URL=https://aisecurities-tech.github.io/portal/
   ```

   The project ref is the 20-letter id in the dashboard address: `supabase.com/dashboard/project/<ref>`.
4. **Run the setup.** In `portal-app/`:

   ```sh
   npm run supabase:setup
   ```

   The setup applies the schema and loads the demo data. It then creates the demo sign-ins, invites you as the first platform administrator, sets the sign-in redirect addresses, and writes the public settings to `.env.local`. It is safe to run again: a re-run refreshes the demo data and leaves real clients alone.
5. **Accept your invitation.** Open the email from Supabase and choose a password. You are now a platform administrator; only you (not the demo accounts) can invite or approve people.
6. **Optional: the ownership check.** Under **Database > Extensions**, turn on `http`. Without it, staff approve ownership by hand.

When you no longer need it, delete the token at [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens). The portal itself never uses it.

## Google and Microsoft sign-in (optional, free)

1. **Google.** In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an *OAuth client ID* of type *Web application*. Set the authorised redirect URI to `https://<ref>.supabase.co/auth/v1/callback`. Paste the client ID and secret into Supabase under **Authentication > Sign In / Providers > Google**.
2. **Microsoft.** In [Microsoft Entra admin center](https://entra.microsoft.com/), go to **App registrations > New registration**. Choose *Accounts in any organizational directory and personal Microsoft accounts*, with the same redirect URI. Create a client secret. Paste the application ID and secret into **Providers > Azure**.
3. Add `VITE_SUPABASE_OAUTH=google,azure` (only the providers you set up) to the build settings, then rebuild.

New people who sign in this way see "waiting for approval" until you invite or approve them under **Users and roles**.

Company single sign-on (SAML) needs Supabase's paid plan.

## Keys: what is public and what is secret

| Value | Where it goes | Secret? |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | The browser bundle and the GitHub Pages build | No. They are designed to be public; row level security protects the data. |
| `SUPABASE_ACCESS_TOKEN` | `.env.local` on your computer only | **Yes.** It can manage your whole Supabase account. |
| Service role key, database password | Never stored by this project | **Yes.** |

## Free plan limits

- **Pausing.** Projects pause after about a week without visitors. Resume them from the dashboard with one click.
- **Size.** 500 MB of database storage and 50,000 monthly active users.
- **Email.** Supabase's built-in email sends only a few messages an hour (password resets, invitations). For more, add your own SMTP under **Authentication > Emails**.
- **Backups.** The free plan has no downloadable backups. It suits a demo or a pilot, not paying clients' data.

## What still uses fixed demo data

Cloud accounts, attack surface, servers, containers, identities, SaaS, AI systems, threat intelligence, invoices and compliance controls still come from the fictional dataset bundled with the app. They become database tables when the real scanners and integrations feed them. Everything people change is stored in the database:

- findings, comments and risk acceptance;
- assets and ownership;
- scans, schedules and requests;
- reports and publishing;
- AI approvals and provider routing;
- integrations, the kill switch, users and invitations;
- the audit log.

## Files

| File | Purpose |
|---|---|
| `supabase/schema.sql` | Tables, row level security, triggers, audit chain, invitations, nightly reset |
| `scripts/supabase-setup.mjs` | One-command setup through the Supabase Management API |
| `scripts/lib/seed-sql.mjs` | Turns `src/data/seed.ts` into the demo snapshot |
| `scripts/test-schema.mjs` | Local database test (`npm run test:db`) |
| `src/lib/supabase.ts` | The browser client |
| `src/auth/supabaseAuth.ts` | Sign-in, second factor, Google and Microsoft, password reset |
| `src/data/remote.ts` | Reads and saves records; the store uses it in database mode |
