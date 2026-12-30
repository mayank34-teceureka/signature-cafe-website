# QA, Performance & Launch Report — Signature Cafe Delhi

This checklist tracks Master Plan sections **6.6–6.8**: functional verification, performance budgets, open `[CONFIRM]` launch blockers, and the controlled soft-launch sequence.

> **Truth-in-data rule:** Nothing marked `[CONFIRM]` may be replaced with guessed phone numbers, alcohol items, fake ratings, or invented reviews. Structured data (`lib/seo/structured-data.ts`) automatically omits `telephone` until `isPhoneConfirmed === true` and never outputs `aggregateRating`.

---

## 1. Automated Verification Suite

Run from project root:

```bash
npm run validate-menu
npm run typecheck
npm test
npm run build
```

| Check | Coverage | File(s) |
| --- | --- | --- |
| Menu schema & integrity | Zod schema validation, zero duplicate slugs, zero alcohol items, zero orphan categories, `verify-before-launch` tagging | `tests/menu-schema.test.ts` |
| Menu filtering | Free-text search, veg/non-veg dietary filter, bestsellers, breakfast, category filter, empty-result handling | `tests/menu-filters.test.ts` |
| Reservation & truth guardrails | Conflicting phone stays unconfirmed (`CONFIRM_ME`), WhatsApp booking message includes rooftop seating preference, JSON-LD omits unconfirmed `telephone` & `aggregateRating` | `tests/reservation-flow.test.ts` |
| Analytics privacy | Zero-PII event sanitization (`lib/analytics.ts`) | Code review + safe SSR/no-throw behavior |
| Build & static routes | `robots.ts` (`/api/`, `/qr` disallowed) and `sitemap.ts` (`/`, `/menu`, `/menu/[category]`, `/visit`, `/gallery`) | `npm run build` |

---

## 2. Functional & UX Checklist (Master Plan 6.6)

### Home (`/`)
- [ ] Hero displays Signature Bridge 3D vista (or `public/images/hero-poster.png` fallback if WebGL is unavailable).
- [ ] Primary CTAs (`View Menu`, `Reserve / Visit`) are immediately readable without waiting for scroll animation.
- [ ] GSAP curtain lift, chapter reveals, and marquee animate smoothly and collapse cleanly under `prefers-reduced-motion: reduce`.
- [ ] `HairlineBridge.tsx` responds subtly to pointer input without blocking clicks or causing horizontal overflow.
- [ ] `LiquidGlassSurface.tsx` stays confined to square-cornered floating chrome with AA text contrast.

### Digital Menu & QR Mode (`/menu`, `/menu/[category]`, `/menu?src=qr`)
- [ ] Menu loads **zero Three.js / WebGL** runtime JS on initial paint.
- [ ] QR scan (`?src=qr`) fires `qr_menu_scan` analytics event with zero PII.
- [ ] Category navigation, search input, Veg / Non-Veg / Bestseller / Breakfast filters update instantaneously.
- [ ] Dietary indicators use **non-color signals** (icon shape + text label) in addition to color.
- [ ] Empty search state displays a calm, clear recovery action (`Clear filters`).
- [ ] Every item with uncertain pricing/availability carries its `verify-before-launch` flag for cafe owner review.
- [ ] **Zero alcohol items** appear anywhere in the dataset, UI, or structured data.

### Visit & Reserve (`/visit`)
- [ ] Address, landmark directions (Majnu Ka Tilla, Yamuna waterfront), and hours render clearly.
- [ ] Phone link behavior respects `isPhoneConfirmed` — displays safe placeholder/action until confirmed.
- [ ] Reservation form validates party size, date, time, seating preference (`Rooftop` / `Indoor`), and builds an accurate pre-filled WhatsApp message containing rooftop preference when chosen.
- [ ] Form errors announce accessibly and fire `reservation_error` without capturing guest PII in analytics.
- [ ] Map/Directions link opens Google Maps and fires `directions_click`.

### Gallery (`/gallery`)
- [ ] Only authentic/cleared visuals or clearly labeled architectural renders are published.
- [ ] All images include descriptive `alt` text, explicit dimensions/aspect ratios (zero CLS), and lazy-load below the fold.

### Printable QR Sheet (`/qr`)
- [ ] Excluded from search indexing (`app/robots.ts` disallows `/qr` and `metadata` sets `noindex`).
- [ ] QR encodes canonical menu URL with `?src=qr` campaign parameter.
- [ ] Clean print stylesheet prints crisp black-on-white codes with high error correction.

### SEO, Metadata & Analytics
- [ ] Exact Master Plan 6.5 page titles match on `/`, `/menu`, `/visit`, `/gallery`, `/qr`.
- [ ] Canonical URLs and Open Graph image (`/images/hero-poster.png`) + Twitter card tags resolve on every route.
- [ ] `Restaurant` JSON-LD omits `telephone` while `isPhoneConfirmed === false`.
- [ ] `Restaurant` JSON-LD omits `aggregateRating` and fake reviews.
- [ ] `Menu` JSON-LD contains only non-alcoholic categories/items from verified dataset.
- [ ] `/robots.txt` allows `/`, disallows `/api/` and `/qr`, and references `/sitemap.xml`.
- [ ] `/sitemap.xml` lists `/`, `/menu`, every `/menu/[category]`, `/visit`, and `/gallery`.
- [ ] Zero PII stored or dispatched by `lib/analytics.ts` (no guest names, phones, emails, or notes).

### Accessibility (WCAG 2.2 AA)
- [ ] All interactive controls meet ≥44×44px touch target size on mobile.
- [ ] Contrast ratio ≥4.5:1 for normal text and ≥3:1 for large text/UI boundaries across both dark and parchment themes.
- [ ] Keyboard-only traversal works end-to-end (Tab, Shift+Tab, Enter, Space, Escape) with visible focus rings.
- [ ] Modals/sheets trap focus and return focus to the triggering button on close.
- [ ] No horizontal scrollbar at 320px, 375px, 390px, 768px, 1280px, or 1440px.

---

## 3. Performance Budgets (Master Plan 6.7)

| Route / Asset | Target Budget | Measurement Method |
| --- | --- | --- |
| `/menu` (QR mobile) LCP | **≤ 2.0 s** on 4G | Lighthouse Mobile (throttled) |
| `/menu` initial JS bundle | **≤ 120 kB** gzipped (zero Three.js) | `next build` route report |
| `/` (Home) LCP | **≤ 2.8 s** (poster paints before GLB hydrates) | Lighthouse Mobile + WebPageTest |
| `/` CLS (all routes) | **≤ 0.05** | Chrome DevTools / Lighthouse |
| `/` INP | **≤ 200 ms** | Real mobile Chrome check |
| `public/models/signature-bridge.glb` | **≤ 2.5 MB** compressed (target < 1.5 MB) | File size inspection |
| `public/images/hero-poster.png` | Optimize to WebP/AVIF or ≤ 350 kB for LCP | `next/image` + asset check |
| WebGL fallback | Graceful poster swap when context lost / disabled | DevTools disable WebGL test |
| Lighthouse scores (`/menu`) | Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO ≥ 95 | Lighthouse CLI |

---

## 4. Open `[CONFIRM]` Launch Blockers (Owner & Mayank Sign-Off)

Every item below must be resolved **before** announcing the site publicly or printing permanent table tents:

| ID | Blocker | Current Safe State | Owner | Status |
| --- | --- | --- | --- | --- |
| `C-01` | **Conflicting phone numbers** across listings/directories | Held as `CONFIRM_ME` (`isPhoneConfirmed = false`); omitted from `Restaurant` JSON-LD `telephone` | Cafe Owner / Mayank | `[CONFIRM]` |
| `C-02` | **WhatsApp booking number** for reservation handoff | Linked to unconfirmed placeholder; must route to active staff phone | Cafe Owner | `[CONFIRM]` |
| `C-03` | **Exact opening & closing hours** (weekday, weekend, last kitchen order) | Placeholder/draft hours flagged for confirmation | Cafe Owner | `[CONFIRM]` |
| `C-04` | **Alcohol policy verification** | Strictly zero alcohol items anywhere in menu or JSON-LD | Cafe Owner | `[CONFIRM]` |
| `C-05` | **Full menu pricing & GST/service-charge note** | Draft items marked `verify-before-launch` | Cafe Manager | `[CONFIRM]` |
| `C-06` | **Production domain (`SITE.domain`)** | Confirm final live domain for canonicals, sitemap, robots, and printed QR codes | Mayank | `[CONFIRM]` |
| `C-07` | **Real photography & video shoot** (Signature Bridge golden hour, rooftop tables, signature dishes) | Architectural Blender render used as poster until real photography replaces/augments it | Cafe / Photographer | `[CONFIRM]` |
| `C-08` | **Google Maps Pin & Zomato/Instagram URLs** | Verify exact share links open the right Majnu Ka Tilla rooftop listing | Mayank | `[CONFIRM]` |
| `C-09` | **Exact floor/landmark walking directions** (staircase/lift access for accessibility) | Confirm exact floor number and signage from Majnu Ka Tilla lane | Cafe Manager | `[CONFIRM]` |
| `C-10` | **Analytics provider ID** (Plausible domain or GA4 measurement ID, or keep cookieless/off) | Zero-PII helper ready; no third-party tracker hard-coded | Mayank | `[CONFIRM]` |

---

## 5. Soft-Launch Sequence (Master Plan 6.8)

1. **Pre-flight build:** Run `npm run validate-menu && npm run typecheck && npm test && npm run build`. All checks must pass green.
2. **Owner review (staging):** Share preview URL with cafe owner to clear blockers `C-01` through `C-09`. Update `content/verified-business-info.ts`, `content/site.ts`, and menu dataset; flip `isPhoneConfirmed = true` **only after** live call & WhatsApp test.
3. **Asset lock & QR print:** Regenerate `public/qr/*` with the confirmed production URL (`npm run generate-qr`). Test-scan printed paper proofs on iOS Camera and Android Google Lens under dim rooftop lighting.
4. **Device smoke test:** Verify `/` (3D + poster fallback), `/menu?src=qr`, and `/visit` WhatsApp handoff on at least one iPhone Safari and one mid-range Android Chrome over cellular 4G.
5. **Pilot rollout (48–72 hours):** Place QR sheets on 3–5 rooftop tables first. Monitor WhatsApp reservation messages, broken link reports, and staff feedback on menu accuracy or pricing typos.
6. **Full launch:** Deploy to all tables, update Instagram bio / Google Business Profile / Zomato website links, submit `https://<domain>/sitemap.xml` in Google Search Console, and verify `Restaurant` + `Menu` JSON-LD with Rich Results Test.
7. **Post-launch week 1:** Review zero-PII event volume (`qr_menu_scan`, `menu_search`, `whatsapp_click`, `directions_click`, `reservation_submit`), fix any high-friction category labels, and decide whether to activate Sanity CMS (Phase 2).
