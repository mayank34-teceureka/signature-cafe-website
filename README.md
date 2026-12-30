# Signature Cafe Delhi

Website and fast mobile QR digital menu for **Signature Cafe Delhi** — a rooftop cafe in Majnu Ka Tilla overlooking the Yamuna and the Signature Bridge.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **React Three Fiber v9 + Three.js**, **GSAP ScrollTrigger**, **Lenis**, and **Zod**.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (home) or [http://localhost:3000/menu?src=qr](http://localhost:3000/menu?src=qr) (QR menu mode).

### Key Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local Next.js dev server |
| `npm run validate-menu` | Validate menu data with Zod (schema, duplicates, alcohol guard, orphans) |
| `npm run generate-qr` | Generate printable QR assets pointing to the canonical `/menu?src=qr` URL |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm test` | Run Node unit tests via `tsx --test tests/*.test.ts` |
| `npm run build` | Validate menu, then run production Next.js build |

---

## Architecture Overview

```text
app/
  page.tsx                 # 3D scroll-story home (Signature Bridge + rooftop chapters)
  menu/page.tsx            # Fast, zero-WebGL digital & QR menu
  menu/[category]/page.tsx # Direct category landing pages (indexed in sitemap)
  visit/page.tsx           # Directions, hours, Call/WhatsApp/Map & rooftop booking handoff
  gallery/page.tsx         # Curated atmosphere, bridge & dish gallery
  qr/page.tsx              # Printable table QR sheet (disallowed in robots.txt)
  robots.ts                # Crawler policy (/api/ and /qr disallowed, sitemap linked)
  sitemap.ts               # Dynamic sitemap covering /, /menu, categories, /visit, /gallery
components/
  home/                    # Editorial scroll chapters
  layout/                  # Header, footer, floating chrome
  menu/                    # Search, dietary filters, category tabs, item cards
  motion/                  # GSAP ScrollTrigger & reduced-motion choreography
  three/                   # R3F v9 bridge scene + GLSL sky/Yamuna gradient shaders
  ui/liquid-glass/         # LiquidGlassSurface (edge-refraction floating chrome)
  ui/                      # HairlineBridge SVG & accessible UI primitives
content/
  site.ts                  # Canonical site URL, nav, brand copy & metadata defaults
  verified-business-info.ts# Truth-checked phone, hours, links & confirmation flags
  menu*                    # Local menu categories & items dataset
lib/
  menu/                    # Zod schema, queries, filtering helpers
  seo/                     # Metadata builders & truth-filtered JSON-LD generators
  integrations/            # WhatsApp booking message builder & external links
  analytics.ts             # Zero-PII privacy-first event helper
blender/
  build_signature_bridge.py       # Procedural Signature Bridge & river scene generator
  signature_bridge_scene.blend    # Saved Blender source scene
  render_golden.png               # Golden-hour preview render
public/
  models/signature-bridge.glb     # Exported WebGL bridge model
  images/                         # Hero poster & optimized imagery
  qr/                             # Generated table QR SVGs/PNGs
tests/
  menu-schema.test.ts      # Zod schema, duplicate slugs, alcohol & orphan guards
  menu-filters.test.ts     # Search, veg/non-veg, bestsellers, breakfast, category tests
  reservation-flow.test.ts # Phone conflict, WhatsApp rooftop message, JSON-LD omission tests
docs/
  DESIGN-SKILLS-AUDIT.md   # How all 7 cloned design repos were applied
  QA-REPORT.md             # Master Plan 6.6–6.8 checklist, budgets & launch blockers
```

### Routes & Performance Separation
- **`/`** carries the interactive 3D Signature Bridge experience with an instant poster fallback (`public/images/hero-poster.png`) and reduced-motion support.
- **`/menu` & `/menu/[category]`** ship **zero Three.js / WebGL** so table QR scans stay fast even on weak indoor 4G signals.
- **`/qr`** generates print-ready table tents and is excluded from search indexing.

---

## Blender 3D Pipeline

The hero landmark is procedurally modeled in Blender to keep geometry clean, lightweight, and easy to re-export:

- **Script:** `blender/build_signature_bridge.py`
- **Source file:** `blender/signature_bridge_scene.blend`
- **Golden-hour render:** `blender/render_golden.png`
- **Runtime asset:** `public/models/signature-bridge.glb`

To rebuild the `.blend`, render, and `.glb` headless:

```bash
blender --background --python blender/build_signature_bridge.py
```

After rebuilding, verify `public/models/signature-bridge.glb` stays well within the mobile performance budget (see `docs/QA-REPORT.md`).

---

## QR Code Generation

Before printing table tents, confirm the final production domain in `content/site.ts` (`SITE.domain`), then run:

```bash
npm run generate-qr
```

Inspect the printable sheet at `/qr` (blocked in `app/robots.ts`) and test-scan printed proofs on both iOS Camera and Android Google Lens under warm/dim rooftop lighting.

---

## Menu Validation

Every production build runs `npm run validate-menu` automatically. It checks:
- Strict Zod schema compliance (`lib/menu/schema.ts`)
- Zero duplicate category or item slugs
- Zero alcohol items (strict non-alcoholic cafe policy)
- Zero orphan categories or broken category references
- `verify-before-launch` tagging on any draft/unverified item fields

To update prices or items in Phase 1, edit the local menu data file, run `npm run validate-menu && npm test`, and commit.

---

## Sanity CMS (Phase 2 Path)

A `sanity/` folder is scaffolded for Phase 2 once the cafe team wants browser-based menu editing without code deploys:
1. Provision a Sanity project and populate `sanity/schemas/` matching `lib/menu/schema.ts`.
2. Switch `lib/menu/queries.ts` to read from Sanity with Next.js cache tags and keep `app/api/revalidate` configured with a webhook secret.
3. Keep `npm run validate-menu` as a CI gate against exported snapshots so the alcohol/slug/schema guarantees remain intact.

---

## Cloned Design Repos Integration

This build integrates patterns and engineering discipline from all **7** local reference repositories in `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/`:
- `GSAP` (3.15.1) — ScrollTrigger scroll story, curtain lift, chapter reveals, marquee
- `hairline` — pointer-reactive isometric line-art SVG (`HairlineBridge.tsx`)
- `liquid-glass-react` (1.1.1) — restrained edge-refraction SVG displacement chrome (`LiquidGlassSurface.tsx`)
- `shadergradient` (v2) — 3-stop smooth RGB sky & Yamuna GLSL gradient shader
- `taste-skill` (2.6) — editorial spacing, anti-generic copywriting, quiet chrome
- `ui-ux-pro-max-skill` — WCAG 2.2 AA contrast, ≥44px targets, keyboard focus traps, non-color dietary signals
- `unslop` — zero AI-slop hype words, zero purple gradients, zero neon clutter, one bright element per screen

Full breakdown: [`docs/DESIGN-SKILLS-AUDIT.md`](docs/DESIGN-SKILLS-AUDIT.md).

---

## SEO, Structured Data & Privacy-First Analytics

- **Metadata (`lib/seo/metadata.ts`):** Canonical URLs, Open Graph (`/images/hero-poster.png`), Twitter cards, and exact page titles for `/`, `/menu`, `/visit`, `/gallery`, and `/qr`.
- **Structured data (`lib/seo/structured-data.ts`):** Outputs `Restaurant` and `Menu` JSON-LD using **verified facts only** — omits `telephone` while `isPhoneConfirmed === false`, omits `aggregateRating`/fake reviews, and omits alcohol.
- **Analytics (`lib/analytics.ts`):** Zero-PII helper supporting `window.plausible` / `window.gtag` (with safe dev logging). Strips personal keys and email/phone patterns defensively; never throws.

---

## Open `[CONFIRM]` Launch Blockers

Do **not** launch publicly or print permanent table QR tents until these are verified by Mayank and the cafe owner (full table in [`docs/QA-REPORT.md`](docs/QA-REPORT.md)):

- `[CONFIRM]` **Phone number conflict** — held as `CONFIRM_ME` (`isPhoneConfirmed = false`); omitted from `Restaurant` JSON-LD `telephone` until confirmed.
- `[CONFIRM]` **WhatsApp booking number** — verify live staff phone receives rooftop reservation messages.
- `[CONFIRM]` **Opening hours & last kitchen order** — weekday/weekend timings.
- `[CONFIRM]` **Alcohol policy** — confirmed non-alcoholic; zero alcohol items allowed.
- `[CONFIRM]` **Menu prices & tax note** — clear all `verify-before-launch` items.
- `[CONFIRM]` **Final production domain** — update `SITE.domain` before regenerating QR codes and submitting sitemap.
- `[CONFIRM]` **Real cafe photography** — confirm final cleared images for gallery & OG assets.
- `[CONFIRM]` **Google Maps pin, Zomato & Instagram links** — verify Majnu Ka Tilla rooftop listing.
