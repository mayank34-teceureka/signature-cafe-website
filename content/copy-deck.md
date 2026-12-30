# Signature Cafe Delhi — Copy Deck

> Single source of truth for public copy. Mirrors `content/site.ts`.
> Internal/unconfirmed data lives in `content/verified-business-info.ts` and never leaks here.

---

## Brand Voice Guardrails

- **Tone**: Warm, unhurried, sensory, grounded in place.
- **Person & tense**: Second person, present tense. Short lines.
- **Sensory nouns to reach for**: river, bridge, steam, neon, marble, butter tea, steel, rail, fairy lights, dusk.
- **Zero**: fake urgency, emoji, invented prices, ratings, offers, founding year, chef names, metro station, or alcohol claims.
- **Note**: *Vodka Stracciatella Pasta* appears strictly as a dish name.
- **Banned hype words**: elevate, seamless, curated experience, tapestry, culinary journey, world-class, nestled, indulge, vibrant, bustling.
- **Buttons are verbs**: `Reserve a Table`, `See the Menu`, `Get Directions`, `Call the Cafe`.

### Triple-Meaning "Signature" Pun (Used TWICE Only)

1. **Hero**: `Our signature is written in lights. Theirs is written in steel.`
2. **Footer**: `Signed, from the rooftop.`

Do not repeat or riff on this pun anywhere else on the site.

---

## Global Facts (Public-Safe)

| Field | Public Copy | Status |
| --- | --- | --- |
| Name | Signature Cafe Delhi | Verified |
| Address | Wongdhen House-15, 15A, New Aruna Nagar, Majnu Ka Tilla, Delhi 110054 | Verified |
| Setting | Rooftop & indoor seating overlooking the Yamuna River and Signature Bridge | Floor `[CONFIRM]` |
| Hours | 8:00 AM – 10:00 PM, every day | Holiday hours `[CONFIRM]` |
| Cost anchor | Approx. ₹1,200 for two | `[CONFIRM]` |
| Phone / WhatsApp | *Hidden until conflict resolved* (`phoneHref: null`) | `[CONFIRM]` |
| Zomato URL | *Slot hidden until confirmed* (`zomatoUrl: null`) | `[CONFIRM]` |
| Nearest metro | *Omitted until verified* | `[CONFIRM]` |
| Instagram | `@signaturecafedelhi` (no follower count displayed) | Handle verified |
| Ratings | *Not published* | Internal only |

---

## Navigation

- **Links**: `Menu` (`/menu`), `Gallery` (`/gallery`), `Visit` (`/visit`)
- **Primary nav action**: `Reserve a Table` (routes to `/visit` or booking modal; hides direct call/WhatsApp links while `isPhoneConfirmed === false`)

---

## Home Page (`/`)

### 1. Hero

- **Eyebrow**: `// MAJNU KA TILLA · DELHI 110054`
- **Headline**: `Time moves slower up here.`
- **Subtitle**: `A rooftop over the Yamuna, facing the Signature Bridge — Tibetan breakfast at dawn, fairy lights by dark.`
- **Pun line (1 of 2)**: `Our signature is written in lights. Theirs is written in steel.`
- **Primary CTA**: `See the Menu`
- **Secondary CTA**: `Reserve a Table`
- **Scroll cue**: `Scroll past dusk`

### 2. 3D Scroll Story

| Scroll Range | Mono State Label | Story Line | Supporting Caption |
| --- | --- | --- | --- |
| `0.00–0.30` | `// 04:30 PM — THE ARRIVAL` | Soft light off the water. First chair by the rail. | Yamuna breeze. Marble tabletops still cool in the shade. |
| `0.30–0.68` | `// GOLDEN HOUR — THE VIEW` | Come for the view. Stay for the table. | Steel cables catch the last sun. Steam rising from kothey. |
| `0.68–1.00` | `// AFTER DARK — SIGNATURE` | Tonight, above the Yamuna. | Warm bulbs overhead. The bridge lit white across the river. |

### 3. Essence Manifesto

- **Eyebrow**: `// THE PLACE`
- **Manifesto**:
  > Good things happen around a table with a view. Sushi and kothey, butter tea and cold coffee, a bridge lighting up outside — Signature is Majnu Ka Tilla's slow rooftop, open from first breakfast to last fairy light.
- **Meta line**: `8:00 AM – 10:00 PM daily · Approx. ₹1,200 for two`

### 4. Marquee Strip

`SUSHI` · `KOTHEY` · `SMASH BURGERS` · `BUTTER TEA` · `COLD COFFEE` · `TIRAMISU` · `LIVE MUSIC`

### 5. Chapters

#### Chapter 01 — `// THE ROOFTOP`
- **Headline**: `A rail above the river.`
- **Body**: Step out of the narrow lanes of New Aruna Nagar and up into open sky. The Yamuna widens below the parapet. Across the bank, the steel pylon of the bridge holds the horizon while you take the corner seat.
- **Asset**: `/images/chapter-rooftop.png`

#### Chapter 02 — `// THE KITCHEN`
- **Headline**: `Nobody has to compromise.`
- **Body**: One table wants kothey momos and butter tea. Another wants sushi, pasta, and a smash burger. The kitchen sends it all out together, unhurried, while the light shifts over the water.
- **Cuisine Chips** (deep-link to `/menu/[category]`):
  - `Soups & Salads` → `/menu/soups-salads`
  - `Appetizers` → `/menu/appetizers`
  - `Pizza & Pasta` → `/menu/pizza-pasta`
  - `Burgers & Sandwiches` → `/menu/burgers-sandwiches`
  - `Momos & Dumplings` → `/menu/momos-dumplings`
  - `Sushi` → `/menu/sushi`
  - `Desserts` → `/menu/desserts`
  - `Drinks` → `/menu/drinks`
- **Asset**: `/images/chapter-kitchen.png`

#### Chapter 03 — `// TONIGHT`
- **Headline**: `8 AM coffee. 8 PM fairy lights.`
- **Body**: Come early for quiet sunlight, breakfast plates, and a clear view across the bank. Come back after sundown when the blue booths glow, the fairy lights switch on, and the river goes dark under the bridge.
- **Footnote**: `Live music on select evenings and weekends — schedule subject to confirmation.`
- **Asset**: `/images/chapter-tonight.png`

### 6. Signature Plates (No Prices Until Confirmed)

| Dish | Slug | Category | Short Note | Asset |
| --- | --- | --- | --- | --- |
| Lamb Smash Burger | `lachha-paratha-mushroom-smash-burger` | `burgers-sandwiches` | Crisp seared edges on a warm toasted bun. | `/images/dish-lamb-smash-burger.png` |
| Kothey Momos | `kothey-momos` | `momos-dumplings` | Golden-bottomed half-fried dumplings, steam inside. | `/images/dish-kothey-momos.png` |
| Vodka Stracciatella Pasta | `vodka-stracciatella-pasta` | `pizza-pasta` | Silky tomato cream finished with cool stracciatella. | `/images/dish-vodka-pasta.png` |
| Nutella Pancakes | `nutella-pancakes` | `desserts` | Warm stacked pancakes built for two forks. | `/images/dish-nutella-pancakes.png` |
| Cheese Fondue | `cheese-fondue` | `appetizers` | Slow-melted pot at the center of the table. | `/images/dish-cheese-fondue.png` |
| Peanut Butter Brownie Shake | `peanut-butter-brownie-shake` | `drinks` | Thick, cold, and poured tall for golden hour. | `/images/dish-pb-brownie-shake.png` |

### 7. Inside the Cafe (Featured Gallery Strip)

Captions strictly tiny mono uppercase:
- `BLUE BOOTHS` — `/images/gallery-blue-booths.png`
- `THE GREEN WALL` — `/images/gallery-green-wall.png`
- `GOLD LIGHT` — `/images/gallery-gold-light.png`

### 8. Conversion Band

- **Eyebrow**: `// COME UP`
- **Headline**: `Save yourself the corner seat.`
- **Body**: Walk in for morning coffee or aim for the hour before dark. We are open every day in Majnu Ka Tilla.
- **Primary CTA**: `Get Directions`
- **Secondary CTA**: `See the Menu`
- **Pending phone note**: `Direct booking line coming soon — walk-ins welcome daily.`
- **Cost anchor**: `Approx. ₹1,200 for two`
- **Asset**: `/images/conversion-night.png`

### 9. Footer

- **Address**: `Wongdhen House-15, 15A, New Aruna Nagar, Majnu Ka Tilla, Delhi 110054`
- **Hours**: `Open daily, 8:00 AM – 10:00 PM. Majnu Ka Tilla, Delhi.`
- **Pun line (2 of 2)**: `Signed, from the rooftop.`
- **Links**: `Menu`, `Gallery`, `Visit`, `@signaturecafedelhi`

---

## Subpages

### `/menu` — Digital Menu
- **Eyebrow**: `// THE MENU`
- **Title**: `From butter tea to smash burgers.`
- **Intro**: `Order for the table, not just yourself. Browse by kitchen section below.`
- **Search placeholder**: `Search dishes or drinks`
- **Table note**: `Seated at the table? Bookmark this page — no PDFs, no pinch-to-zoom.`

### `/gallery` — Space & Plates
- **Eyebrow**: `// GALLERY`
- **Title**: `Inside and overhead.`
- **Intro**: `Blue booths, marble, steam off the plates, and the steel arch across the river.`
- **Captions**: `BLUE BOOTHS`, `THE GREEN WALL`, `GOLD LIGHT`, `ROOFTOP RAIL`, `AFTER DARK`, `THE TABLE`

### `/visit` — Directions & Hours
- **Eyebrow**: `// VISIT`
- **Title**: `Find the rooftop.`
- **Intro**: `Inside New Aruna Nagar, Majnu Ka Tilla. Look up for the river edge and follow the stairs to open air.`
- **Phone pending copy**: `Our direct line is being confirmed before we list it here. Walk in between 8:00 AM and 10:00 PM or message us on Instagram.`
- **Buttons**: `Get Directions`, `Follow on Instagram`, `See the Menu`

### `/qr` — Print QR Landing
- **Eyebrow**: `// TABLE QR`
- **Title**: `Scan for the menu.`
- **Intro**: `Fast mobile menu designed for bright afternoons and dark rooftops.`
- **Button**: `See the Menu`
