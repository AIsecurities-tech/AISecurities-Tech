# AISecurities-Tech portal

The signed-in customer application: sign-in, the application shell (sidebar, top bar, module menu) and a template page for every module. Modules go live one by one.

This folder is independent of `public-website/` (the marketing site) and of `frontend/` (the earlier console prototype). It shares only the brand and colour system.

## Run it

```bash
cd portal-app
npm install
npm run dev        # http://localhost:4400
npm test           # sign-in rules, sessions, role-based menu, full sign-in flow
npm run build      # type check + production build into dist/
npm run preview    # serve dist/ at http://localhost:4400
```

## What is in the demo

All 48 modules run on mock data held in the browser. Nothing is sent anywhere, and **Reset demo data** in the user menu restores the starting state.

| Area | What it does |
|---|---|
| Sign-in and session | Google, Microsoft and single sign-on buttons; email and password; 6-digit verification step; forgot password; lockout after 5 failures; sign-out after 30 minutes idle or 12 hours in total |
| Demo data | 4 clients (2 billed in INR, 2 in USD), 48 assets, about 90 findings, scans, signed scopes, engagements, 8 cloud accounts across AWS, Azure, Google Cloud, Oracle and Alibaba, reports, evidence, controls, integrations, schedules, incidents, CVEs, invoices and AI systems |
| Client scope | Staff switch between "All clients" and one client; client users see only their own organisation |
| Findings | Filter, sort and search; a detail panel with status workflow, retest, risk acceptance, AI check and comments; a remediation board |
| Testing | VAPT with a safety check (ownership proof, signed scope, testing window, kill switch) before any scan starts; web, API, network, server, cloud, container, DevSecOps, identity and SaaS pages |
| Compliance and reports | Framework scores, controls, evidence, report drafting and publishing, and a printable report with a SHA-256 seal and certificate |
| AI Security Center | 17 pages: assistant with cited sources, rule-based code review, AI providers and routing, AI system inventory, AI findings, approvals for AI actions, usage and budgets, knowledge base and more |
| Administration | Scheduler, integrations, billing, users and invites, platform settings with the kill switch, and an audit log whose hash chain can be verified |
| Themes | Light by default, dark on request, remembered per browser |

## Demo sign-in (default)

`VITE_AUTH_MODE=mock` (the default) signs in inside the browser so the screens can be explored. **It is not security and holds no real data.** Every demo account uses the password `Demo@2026`, then any 6-digit code:

| Role | Email |
|---|---|
| Platform administrator | admin@demo.aisecurities.tech |
| Security analyst | analyst@demo.aisecurities.tech |
| Client administrator | client@demo.aisecurities.tech |
| Client viewer | viewer@demo.aisecurities.tech |

The demo follows the same rules the real sign-in will: the same error for an unknown email and a wrong password, a 15-minute pause after 5 failed attempts, and a second factor.

## Database mode (Supabase)

Set `VITE_AUTH_MODE=supabase` to use real sign-in and a shared Postgres database, with client separation, the scan gate and the audit chain enforced by the database. Setup takes one command (`npm run supabase:setup`); see [docs/SUPABASE.md](docs/SUPABASE.md). `npm run test:db` tests the database rules locally.

## Real sign-in

Copy `.env.example` to `.env.local` and set `VITE_AUTH_MODE=api` and `VITE_API_URL`. The app then calls `POST /auth/login`, `/auth/mfa`, `/auth/password/forgot` and `/auth/logout` with cookies (`credentials: include`); the backend keeps the session in an httpOnly cookie, so no token is stored in the browser. Those routes are plan item **I-1** in `docs/IMPLEMENTATION_PLAN.md`; Google, Microsoft and SAML/OIDC single sign-on are item **I-31**. Set `VITE_SSO_GOOGLE_URL`, `VITE_SSO_MICROSOFT_URL` and `VITE_SSO_SAML_URL` to the backend's start URLs; until then the buttons say sign-on is not set up.

## Adding or replacing a module

Every module is one entry in `src/features/registry.ts` (label, icon, group, who can see it, summary). Its screen is a component listed in `src/screens/index.ts`, keyed by the module id. Screens read and change data only through `useStore()` in `src/data/store.tsx`, so moving to the real API means swapping the store's data source rather than rewriting screens.

## Folder structure

```text
portal-app/
├── src/
│   ├── App.tsx                 routes
│   ├── config.ts               build-time settings (VITE_*)
│   ├── auth/                   types, demo provider, API provider, session context and guard
│   ├── features/registry.ts    every module, grouped, with who can see it
│   ├── layout/AppShell.tsx     sidebar, top bar, user menu, notifications, module search
│   ├── pages/                  sign-in, module page, not found
│   ├── data/                   types, seed data, store (actions and audit chain), Supabase access, SHA-256
│   ├── lib/supabase.ts         Supabase client (database mode only)
│   ├── screens/                one component per module, grouped by area
│   ├── ui/ui.tsx               tables, panels, charts, drawer, modal, toasts
│   ├── components/common.tsx   logo, wordmark, theme switch, demo badge
│   └── styles/                 app.css (tokens, shell) and screens.css (module screens, print)
├── supabase/schema.sql         database: tables, row level security, audit chain, scan gate
├── scripts/                    Supabase setup, demo snapshot, database test
├── docs/SUPABASE.md            database mode setup guide
└── public/favicon.svg
```

## Hosting note

The build is a single-page app. A static host must send every unknown path to `index.html` so links such as `/app/cloud` work after a refresh. To serve it under a sub-path, build with `BASE_PATH=/portal/`.
