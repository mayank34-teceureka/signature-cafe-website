# Research Sources & Verification Log — Signature Cafe Delhi

Internal documentation for facts used in `content/verified-business-info.ts` and `content/site.ts`. Do not expose internal notes, conflicting phone numbers, or unverified metrics on public routes.

---

## 1. Established Working Facts (Used in Public Copy)

| Fact | Value | Notes / Caveats |
| --- | --- | --- |
| Business Name | Signature Cafe Delhi | Consistent across social handle and directory listings. |
| Address | Wongdhen House-15, 15A, New Aruna Nagar, Majnu Ka Tilla, Delhi 110054 | Verify exact entrance door and floor number on site. |
| Setting | Rooftop + indoor seating facing Yamuna River & Signature Bridge | Exact rooftop floor marked `[CONFIRM]`. |
| Hours | 8:00 AM – 10:00 PM, every day | Holiday exceptions and last-order cutoff marked `[CONFIRM]`. |
| Cost anchor | Approx. ₹1,200 for two | Flagged `[CONFIRM]` in `verified-business-info.ts`. |
| Instagram handle | `@signaturecafedelhi` | Follower count (~8.2K noted during research) is **internal only** and never displayed publicly. |
| Menu categories | Soups & Salads, Appetizers, Pizza & Pasta, Burgers & Sandwiches, Momos & Dumplings, Sushi, Desserts, Drinks | Mapped to `/menu/[category]` slugs. Individual prices withheld until printed/POS menu is verified. |
| Signature dish names | Lamb Smash Burger (`lachha-paratha-mushroom-smash-burger`), Kothey Momos, Vodka Stracciatella Pasta, Nutella Pancakes, Cheese Fondue, Peanut Butter Brownie Shake | No prices published on homepage copy until confirmed. |

---

## 2. Source Conflicts & Open Verification Items

See `CONFIRM_ITEMS` in `content/verified-business-info.ts` for the structured tracker (17 items total). Highest-risk conflicts:

1. **Phone Number Conflict (P0)**
   - Two different numbers appeared across external listings: `+91 81301 07523` and `+91 84488 21008`.
   - Resolution in code: `content/site.ts` exports `phoneDisplay: "CONFIRM_ME"`, `phoneHref: null`, `whatsappHref: null`, and `isPhoneConfirmed: false`. No `tel:` or `wa.me` link is rendered publicly until the owner confirms the live line.
2. **Map Pin Coordinates (P1)**
   - Working pin recorded as `28.702755, 77.228827` (Wongdhen House-15, 15A).
   - Action: Verify on-site inside Majnu Ka Tilla lanes so cabs and walkers are not routed to the outer road.
3. **Nearest Metro Station (P1)**
   - Third-party listings and blogs often confuse walking times or exits around North Delhi / Majnu Ka Tilla.
   - Resolution: Publish **nothing** about a metro station until verified by staff.
4. **Live Music Schedule (P1)**
   - Mentioned only with `"schedule subject to confirmation"`. Do not publish specific weekdays or start times until approved.
5. **Zomato / Delivery & Reservation Links (P1–P2)**
   - `zomatoUrl` is `null` so the UI slot stays hidden until the canonical URL is supplied.

---

## 3. Source Categories Consulted During Discovery

- **Google Maps / Google Business listings**: Address, working pin (`28.702755, 77.228827`), hours pattern, rooftop view context. *(Ratings intentionally not published publicly.)*
- **Zomato / Justdial directory profiles**: Cost-for-two benchmark (`Approx. ₹1,200 for two`), kitchen category spread, phone conflict detection. *(Ratings intentionally not published publicly; official Zomato URL pending owner confirmation.)*
- **Instagram (`@signaturecafedelhi`)**: Brand positioning, rooftop/indoor aesthetic (blue booths, botanical green wall, warm fairy lights, pale marble), signature dishes, live music cues. *(Approximate follower count ~8.2K kept internal only.)*

---

## 4. Deliberate Exclusions (Do Not Publish Without Primary Proof)

- Individual dish prices, GST percentage, or discretionary service charge claims.
- Discounts, coupons, happy hours, or bank offers.
- Founding year / establishment date.
- Chef, founder, or owner names.
- Nearest metro station, exit gate, or walking time.
- Star ratings or review counts from Google, Zomato, or Justdial.
- Instagram follower counts in static copy.
- Any mention of alcoholic beverages or bar service *(the dish name "Vodka Stracciatella Pasta" is permitted purely as a pasta title)*.
- Parking availability claims or lift/accessibility guarantees before on-site check.

---

## 5. Pre-Launch Sign-Off Protocol

1. Owner reviews all 17 entries in `CONFIRM_ITEMS` (`content/verified-business-info.ts`).
2. Update `SITE.phoneDisplay`, `SITE.phoneHref`, `SITE.whatsappHref`, `SITE.isPhoneConfirmed`, and `SITE.zomatoUrl` in `content/site.ts` only after written confirmation.
3. Cross-check `content/copy-deck.md` and live menu JSON against the dated printed menu before running `npm run build`.
