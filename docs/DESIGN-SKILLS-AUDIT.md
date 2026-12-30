# Design Skills & Local Reference Repos Audit — Signature Cafe Delhi

This document maps all **7 cloned repositories** in `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/` to concrete engineering, visual, accessibility, and copy decisions implemented in `signature-cafe-website`.

| Repo | Version / Identity | Primary Role in This Build | Key Surface / Module |
| --- | --- | --- | --- |
| `GSAP` | `gsap` `3.15.1` (local ref) / `^3.12.7` (app dep) | ScrollTrigger storytelling, curtain lift, chapter reveals, continuous marquee | `components/motion/*`, `components/home/*` |
| `hairline` | `hairline-monorepo` (`lucasmarkes/hairline`) | Isometric/line-art pointer-reactive SVG figure | `components/ui/HairlineBridge.tsx` (or home/brand emblem slot) |
| `liquid-glass-react` | `liquid-glass-react` `1.1.1` | Subtle edge-refraction SVG displacement surface constrained to square corners & floating chrome | `components/ui/liquid-glass/LiquidGlassSurface.tsx` |
| `shadergradient` | `Shader Gradient v2` (`ruucm/shadergradient`) | 3-stop smooth RGB sky & Yamuna GLSL gradient shader architecture (Next.js 15 + R3F v9 compatible) | `components/three/shaders/*` |
| `taste-skill` | `Taste Skill 2.6` (`Leonxlnx/taste-skill`) | Editorial spacing, anti-generic copywriting, quiet chrome, authentic hospitality tone | Layout tokens, typography rhythm, all copy across `/`, `/menu`, `/visit`, `/gallery` |
| `ui-ux-pro-max-skill` | `UI UX Pro Max` (`nextlevelbuilder/ui-ux-pro-max-skill`) | WCAG 2.2 AA contrast, ≥44px touch targets, keyboard focus traps, non-color dietary signals | `app/globals.css`, menu controls, sticky actions, sheets/dialogs |
| `unslop` | `unslop` (`heydamir/unslop`) | Zero AI-slop hype words, zero purple gradients, zero neon clutter, one bright element per screen | Full visual & copy audit across all pages and components |

---

## 1. `GSAP` (3.15.1)

- **Reference path:** `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/GSAP`
- **What we applied:**
  - `ScrollTrigger`-driven chapter progression tying vertical scroll directly to camera perspective, dusk-to-golden-hour lighting mood, and section reveals.
  - **Curtain lift** transition on the opening Signature Bridge hero so the view opens onto the rooftop vista without blocking immediate access to the menu CTA.
  - **Chapter reveals** using compositor-friendly transforms (`transform` + `opacity`) so motion stays smooth at 60fps on desktop and mid-range phones.
  - **Continuous marquee** for grounded brand highlights without jarring jumps or distracting flicker.
  - **Reduced-motion discipline:** Every scroll-triggered reveal and marquee respects `prefers-reduced-motion: reduce`, collapsing directly to legible static resting states.

## 2. `hairline`

- **Reference path:** `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/hairline`
- **What we applied:**
  - Architectural line-art inspiration ("thirty-three isometric line figures that answer the pointer") translated specifically to the cafe's landmark: **Signature Bridge** over the Yamuna.
  - Implemented as **`HairlineBridge.tsx`** — a crisp, lightweight, pointer-reactive isometric/line-art SVG figure that responds subtly to cursor movement without loading a heavy extra 3D canvas.
  - Serves as a graceful visual signature in non-WebGL contexts, editorial breaks, and low-power/reduced-motion fallbacks.

## 3. `liquid-glass-react` (1.1.1)

- **Reference path:** `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/liquid-glass-react`
- **What we applied:**
  - Edge-refraction SVG displacement glass treatment adapted into **`LiquidGlassSurface.tsx`** inside `components/ui/liquid-glass/`.
  - **Strict constraint:** Used **only** on square-cornered floating chrome (such as minimal floating header/action bars or compact floating overlays), never smeared over body copy, full-page backgrounds, or dense QR menu rows.
  - Keeps text contrast rock-solid with a dark/warm translucent scrim behind content and degrades cleanly to standard CSS `backdrop-filter` / solid tinted surfaces on browsers without full SVG displacement support.

## 4. `shadergradient` (v2)

- **Reference path:** `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/shadergradient`
- **What we applied:**
  - Followed Shader Gradient v2's Next.js 15 App Router compatibility guidance (React 19 + `@react-three/fiber` v9 + `three`).
  - Built a **3-stop smooth RGB sky & Yamuna GLSL gradient shader** rather than noisy multi-blob backgrounds, capturing the real Delhi sky shift from dusk indigo through warm terracotta/amber horizon to calm river reflection.
  - Tuned vertex/fragment math to stay lightweight on mobile GPUs and pause or drop cleanly to the static poster (`public/images/hero-poster.png`) when WebGL is unavailable or `prefers-reduced-motion` is active.

## 5. `taste-skill` (2.6)

- **Reference path:** `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/taste-skill`
- **What we applied:**
  - **Editorial spacing:** Generous breathing room, clear typographic hierarchy, disciplined content column widths, and intentional negative space around photography and 3D vistas.
  - **Anti-generic copywriting:** Plain, concrete, place-rooted copy — Majnu Ka Tilla, Yamuna waterfront, Signature Bridge pylon, wood-fired pizza, Himalayan/Tibetan comfort plates, rooftop sunset — instead of empty hospitality clichés.
  - **Quiet chrome:** Navigation, filter chips, and footer stay understated so the bridge view, photography, and actual dish prices lead the screen.

## 6. `ui-ux-pro-max-skill`

- **Reference path:** `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/ui-ux-pro-max-skill`
- **What we applied:**
  - **WCAG 2.2 AA contrast:** Verified foreground/background pairings across dark hero bands, translucent floating bars, and light/parchment QR menu surfaces.
  - **Touch targets ≥ 44×44px:** All mobile menu category pills, search clear buttons, Call/WhatsApp/Directions buttons, modal close icons, and reservation controls meet minimum tap height and width.
  - **Keyboard & focus management:** Visible focus rings, semantic `<button>` / `<a>` elements, Escape-to-close and proper focus return / trapping inside drawers and modals.
  - **Non-color dietary signals:** Veg, egg, and non-veg indicators pair color with distinct **geometric symbols + text labels** (e.g., filled circle inside square / triangle / explicit "Veg" / "Non-Veg" text) so dietary status never relies on hue alone.

## 7. `unslop`

- **Reference path:** `/Users/mayankkumar/.gemini/antigravity/scratch/design-repos/unslop`
- **What we applied:**
  - **Zero AI-slop hype copy:** Removed buzzwords ("elevate", "unleash", "seamless journey", "culinary symphony", "curated experience", "next-level", "magic awaits").
  - **Zero purple gradients & zero neon clutter:** Palette is anchored strictly to Delhi dusk twilight, warm limestone/terracotta, brass/amber golden-hour light, deep espresso/charcoal, and crisp off-white paper for the QR menu.
  - **One bright element per screen:** Each viewport prioritizes a single clear visual accent/action (e.g., Menu CTA on the hero, active dietary/category state on `/menu`, WhatsApp/Reserve submit on `/visit`) instead of competing glowing badges.
  - **No fake trust signals:** Zero invented star ratings, zero placeholder customer reviews, zero unconfirmed alcohol menus, and unconfirmed phone numbers stay strictly omitted from structured data until verified by the cafe.

---

## Pre-Launch Sign-off Note

Before public DNS switch, re-run a quick visual redline across real Android Chrome and iOS Safari viewports (390×844 and 1440×900) to confirm `LiquidGlassSurface`, `HairlineBridge`, GSAP scroll triggers, and WebGL shader fallback render cleanly alongside real cafe photography.
