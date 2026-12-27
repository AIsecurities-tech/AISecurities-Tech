# Design system

All values live as CSS custom properties at the top of `src/styles/main.css`. Light mode is the default (`:root`); dark mode redefines the same tokens under `:root[data-theme="dark"]`. Components use tokens only, so both themes always match.

## Colour palette

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#ffffff` | `#070d1a` | Page background |
| `--bg-2` | `#f5f8fc` | `#0a1324` | Tinted sections, footer |
| `--surface` | `#ffffff` | `#0e1729` | Cards, menus, frames |
| `--surface-2` | `#f2f6fb` | `#132036` | Inner panels, hover rows |
| `--border` / `--border-strong` | `#e2e8f0` / `#cbd5e1` | 15% / 28% blue-grey | Borders |
| `--text` | `#0b1b33` (navy) | `#eef3fb` | Headings, body |
| `--text-2` | `#3f4f66` | `#b6c3d6` | Secondary text |
| `--text-3` | `#5b6a80` | `#97a6bc` | Labels, captions |
| `--primary` | `#1f5eff` | `#6b96ff` | Buttons, links, icons |
| `--cyan` | `#0891b2` | `#22d3ee` | Gradient, animated packets |
| `--violet` | `#6d4aff` | `#a78bfa` | Gradient text accent |
| `--good` / `--warn` / `--bad` | green / amber / red | lighter tints | Status, risk levels |
| `--grad` | blue → cyan | blue → cyan | Brand mark, icon tiles, CTA band |

Text colours were chosen for WCAG 2.2 AA contrast on their surfaces in both themes (`--text-3` is the lightest text colour used for body-size copy).

## Typography

- **Typeface:** system stack led by Inter / Segoe UI Variable (no web-font download).
- **Scale:** `h1` `clamp(36px, 5.2vw, 62px)` / 760 weight / -0.035em; page-hero `h1` `clamp(34px, 4.6vw, 56px)`; `h2` `clamp(28px, 3.4vw, 42px)` / 720; `h3` 19px / 680; body 16px / 1.6; lead `clamp(17px, 1.5vw, 19px)`; eyebrow 13px uppercase, 0.1em tracking.
- Units are px with `clamp()`; the browser's zoom scales everything.

## Spacing and radius

- Base unit: 2px; common steps 8, 12, 16, 20, 24, 32, 48, 64, 96.
- Section padding 96px (72px under 860px). Card padding 26px (22px on phones). Grid gap 20px.
- Radius: `--r` 12px (inputs, small tiles), `--r-lg` 18px (cards), `--r-xl` 26px (frames, CTA band, large panels).
- Container: `min(1240px, 100% - 32px)`, so phones keep a 16px gutter. Header container widens to 1480px.

## Components

| Component | Class | Notes |
|---|---|---|
| Buttons | `.btn` + `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-link`, `.btn-light`, `.btn-outline-light` | 46px tall; lift 2px and light sweep on hover; arrow nudges right |
| Icon button | `.icon-btn` | 44×44 touch target (theme and menu toggles) |
| Card | `.card` | Lifts 5px, soft shadow, gradient border fades in, icon tile rotates slightly |
| Link card | `.card.link-card` | Title, one line, business impact, "Learn more" arrow |
| Feature card | `.card.feature-card` | Title, one line, status badge |
| Status badge | `.badge-available`, `.badge-integration`, `.badge-planned` | Every capability carries one |
| Plain-language finding | `.finding` | Six questions, then a "Technical details" disclosure |
| Browser frame | `.frame` | Product mockups; tilts toward a fine pointer |
| Steps | `.steps` | Numbered process cards |
| Tabs | `[data-tabs]` with `role="tab"` | Arrow-key navigation, panels shown without JS |
| FAQ | `.faq-item` (`<details>`) | Plus sign rotates; answer slides in |
| Forms | `.lead-form`, `.field` | Visible labels, inline errors, honeypot |
| CTA band | `.cta-band` | Animated gradient with grid glow |
| Pricing | `.seg`, `.plan` | Currency and billing switches, popular plan ring |

## Hover effects

Cards (`translateY(-5px)`, shadow, gradient border), buttons (`translateY(-2px)`, sweep), navigation links (gradient underline grows from the left), footer links (underline), dropdown links (slide 2px, icon scales), tiles and chips (lift 2px), frames (accent ring), list rows on hero art and AI layers (slide right).

## Animations

- Reveal on scroll: elements with `data-reveal` fade and slide up when they enter the viewport (IntersectionObserver), staggered by `--i` × 70ms. Content is visible if the script does not run.
- Hero: drifting gradient blobs, slow rotating orbits, dashed connection lines, packets travelling to each asset, pulsing nodes, floating status chips.
- Counters count up once, only for facts derived from the site's data (clouds, roles, frameworks, services).
- Dropdowns fade and slide; the mobile drawer fades and slides; the theme switch cross-fades colours.
- All animation uses `transform` and `opacity` where possible. Under `prefers-reduced-motion: reduce` animations and transitions are turned off and everything is shown at once.

## Light and dark themes

- Light is the default. The toggle in the header saves the choice in `localStorage` (`theme`).
- A tiny inline script in `<head>` applies the saved theme before first paint, so there is no flash.
- `color-scheme` and `theme-color` follow the theme.

## Responsive breakpoints

| Width | Change |
|---|---|
| ≥ 1500px | Full header navigation with dropdowns |
| < 1500px | Menu button and slide-in drawer |
| < 1100px | Four-column grids become two; footer stacks |
| < 1000px | Hero, split sections and forms become one column; three-column grids become two |
| < 860px | Two-column grids become one; section padding 72px |
| < 640px | All grids one column; "Talk to a Security Expert" moves into the drawer |
| < 420px | "Get a Demo" moves into the drawer |
