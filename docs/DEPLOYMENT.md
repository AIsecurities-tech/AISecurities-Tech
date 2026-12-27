# Deployment

The website is a static site. `npm run build` writes plain HTML, CSS and JavaScript to `dist/`, which any static host can serve. It has no runtime server, no database and no connection to the existing portal.

## Requirements

- Node.js 18 or later (tested with Node 24). No npm packages are installed: the build uses Node built-ins only.

## Commands

Run from `public-website/`:

| Command | What it does |
|---|---|
| `npm run build` | Builds every page into `dist/` |
| `npm run dev` | Builds, then serves `dist/` at http://localhost:4300 |
| `npm run serve` | Serves an existing `dist/` (set `PORT` to change the port) |
| `npm run check` | Builds, then checks every page: titles, descriptions, one `h1`, image alt text, unique ids, internal links and anchors, sitemap, JSON-LD, banned claims, JavaScript syntax |
| `npm run docs` | Regenerates `docs/FEATURE-MAPPING.md` from `src/data/` |

After editing content in `src/data/`, run `npm run check` and `npm run docs`.

## Environment variables (build time)

| Variable | Default | Purpose |
|---|---|---|
| `SITE_URL` | empty | Final origin, e.g. `https://www.your-domain.com`. Adds canonical URLs and `og:url`, and is used in `sitemap.xml` and `robots.txt` (they use `https://www.example.com` until it is set) |
| `FORM_ENDPOINT` | empty | URL that receives form submissions as JSON (`POST`, fields: type, name, email, company, phone, industry, service, message). Empty means forms show a "not connected yet" message with the contact email |
| `PORTAL_URL` | empty | Origin of the customer portal, e.g. `https://portal.your-domain.com`. The `/login/` page sends people there: Google → `/auth/sso/google`, Microsoft → `/auth/sso/microsoft`, single sign-on → `/auth/sso?domain=…`, email → `/?email=…`, forgot password → `/auth/password/forgot`. Empty means the login page says the portal is not connected yet. The website never receives a password. The portal must provide these routes (human sign-in and SSO are plan items I-1 and I-31) |
| `PORT` | 4300 | Local server port only |

No secrets are needed or stored. Never put API keys in this site: everything in `dist/` is public.

Example:

```bash
SITE_URL=https://www.your-domain.com FORM_ENDPOINT=https://forms.your-domain.com/lead npm run build
```

## Hosting

Upload `dist/` to any static host: an object storage bucket behind a CDN, Netlify, Vercel (static), Cloudflare Pages, GitHub Pages or an Nginx server.

- **Routing:** pages are folders with `index.html` (`/platform/cloud-security/` → `platform/cloud-security/index.html`). Hosts serve these without rewrites. Configure `404.html` as the not-found page.
- **Caching:** files under `/assets/` have a content hash in their name; cache them for a year (`immutable`). Serve HTML with `no-cache`.
- **Headers (recommended):** `Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self' 'sha256-…'` (the two small inline scripts: theme boot and site config; compute their hashes from the built HTML, or move them to files), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`. If `FORM_ENDPOINT` is on another origin, add it to `connect-src`.
- **Domain:** point the domain at the host, set `SITE_URL` to the same origin and rebuild.

### Nginx example

```nginx
server {
  listen 443 ssl http2;
  server_name www.your-domain.com;
  root /var/www/public-website/dist;
  location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
  location / { try_files $uri $uri/ =404; add_header Cache-Control "no-cache"; }
  error_page 404 /404.html;
}
```

## Before going live

1. Replace the placeholders in `src/data/site.mjs`: brand, emails, phone, address, social links, portal URL.
2. Confirm each service's `status` in `src/data/services.mjs` and the plans in `src/data/content.mjs`.
3. Have the privacy policy, terms and cookie page reviewed by legal counsel.
4. Set `SITE_URL` and `FORM_ENDPOINT`, then `npm run check`.
5. Replace `og-image.png` (a generated gradient) with a designed sharing image if wanted: put it in `public/og-image.png`.

## Relationship to the existing application

This folder is independent. It does not import from, call, or change the portal in `app/` or `frontend/`, and it reuses no production configuration or secrets. Deleting `public-website/` removes it completely.
