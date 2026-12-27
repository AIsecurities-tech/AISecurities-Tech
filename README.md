# Public website

A new, independent, customer-friendly public website for the cybersecurity platform and services. It lives entirely in this folder and does not touch the existing portal (`app/`, `frontend/`).

- **What it is:** 65 static pages: home, platform overview and 15 capability pages, AI Security Center with governance and red-teaming pages, solutions, 17 service pages, 9 industry pages, resources, blog with 3 guides, case studies, sample report, trust, pricing (INR/USD), contact, login, consultation, privacy, terms, cookie preferences and 404.
- **How it is built:** a dependency-free Node build (`build.mjs`) renders typed content in `src/data/` through templates in `src/templates/` to plain HTML in `dist/`. One stylesheet (`src/styles/main.css`) and one script (`src/scripts/main.js`).
- **Light and dark:** light by default, toggle in the header, saved per browser, no flash on load.
- **Honest by design:** every capability is labelled Available, Integration or Planned to match the code; no invented customers, testimonials, statistics or certifications.

## Quick start

```bash
cd public-website
npm run dev      # build and serve at http://localhost:4300
npm run check    # build and run all quality checks
npm run docs     # regenerate docs/FEATURE-MAPPING.md
```

No `npm install` is needed.

## Folder structure

```text
public-website/
├── build.mjs                 build: pages, hashed assets, sitemap, robots, favicon, OG image
├── scripts/
│   ├── serve.mjs             local static server
│   ├── check.mjs             link, SEO, heading and claim checks
│   └── feature-map.mjs       writes docs/FEATURE-MAPPING.md
├── src/
│   ├── data/                 all content: site settings, modules, AI, services, industries, pricing
│   ├── templates/            layout (head, header, footer), components, page builders, icons
│   ├── styles/main.css       design tokens, components, animations, responsive rules
│   └── scripts/main.js       theme, menus, reveal, counters, tilt, tabs, pricing, forms
├── public/                   static files copied as-is (add images and logos here)
├── docs/
│   ├── FEATURE-MAPPING.md    every feature → website section → status
│   ├── DESIGN-SYSTEM.md      colours, type, spacing, components, effects, breakpoints
│   └── DEPLOYMENT.md         commands, environment variables, hosting
└── dist/                     build output (git-ignored)
```

## Editing content

- Company details and placeholders: `src/data/site.mjs`.
- Platform capabilities and their status: `src/data/modules.mjs`.
- AI Security Center: `src/data/ai.mjs`.
- Services and whether each is offered today: `src/data/services.mjs`.
- Industries, solutions, home content, FAQ, pricing and blog guides: `src/data/content.mjs`.

Then run `npm run check` and `npm run docs`.

## Why no framework

React, Vite, Tailwind and Framer Motion were preferred where compatible. They would add a separate dependency tree and an install step to the repository; this site needs neither a client-side router nor runtime state. Static HTML gives the fastest load, works without JavaScript, deploys to any host and keeps the existing application's dependencies untouched. The templates are plain functions, so moving to a framework later is straightforward.

## Hosting

Live at **https://aisecurities-tech.github.io/** (GitHub Pages).

- This repo holds the source. `.github/workflows/check.yml` builds and checks every push.
- [AIsecurities-tech/AIsecurities-tech.github.io](https://github.com/AIsecurities-tech/AIsecurities-tech.github.io) publishes it: its workflow pulls this repo, runs `npm run check` with `SITE_URL=https://aisecurities-tech.github.io` and deploys `dist/` to Pages. It runs hourly; to publish a change at once, open that repo's **Actions → Deploy website → Run workflow**.
