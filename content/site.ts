/**
 * Public-facing site config, brand copy, navigation, and IA exports for
 * Signature Cafe Delhi.
 *
 * Rules enforced here:
 * - Zero invented prices, ratings, offers, founding year, chef names, or metro station.
 * - Zero alcohol claims anywhere in public copy (dish name "Vodka Stracciatella Pasta" only).
 * - Conflicting phone numbers stay strictly out of public exports until verified.
 * - Triple-meaning "Signature" pun appears TWICE ONLY: Hero and Footer.
 */

export type MenuCategorySlug =
  | "soups-salads"
  | "appetizers"
  | "pizza-pasta"
  | "burgers-sandwiches"
  | "momos-dumplings"
  | "sushi"
  | "desserts"
  | "drinks";

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  domain: string;
  locale: string;
  address: {
    line1: string;
    line2: string;
    cityPostal: string;
    full: string;
    rooftopNote: string;
    mapsUrl: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  hours: {
    display: string;
    days: string;
    opens: string;
    closes: string;
    footnote: string;
  };
  costAnchor: string;
  phoneDisplay: string;
  phoneHref: string | null;
  whatsappHref: string | null;
  isPhoneConfirmed: boolean;
  zomatoUrl: string | null;
  instagramHandle: string;
  instagramUrl: string;
  ctaLabels: {
    reserve: string;
    menu: string;
    directions: string;
    call: string;
    gallery: string;
    instagram: string;
  };
  nav: readonly NavItem[];
  footerNote: string;
  footerPunLine: string;
}

export interface ScrollStoryState {
  id: "arrival" | "golden-hour" | "after-dark";
  range: readonly [number, number];
  label: string;
  line: string;
  caption: string;
}

export interface MenuCategoryLink {
  slug: MenuCategorySlug;
  label: string;
  href: `/menu/${MenuCategorySlug}`;
  shortNote: string;
}

export interface ChapterItem {
  index: "01" | "02" | "03";
  id: "rooftop" | "kitchen" | "tonight";
  eyebrow: string;
  headline: string;
  body: string;
  image: string;
  imageAlt: string;
  footnote?: string;
  showCuisineChips?: boolean;
}

export interface SignaturePlate {
  id: string;
  slug: string;
  name: string;
  menuCategory: MenuCategorySlug;
  note: string;
  image: string;
  imageAlt: string;
}

export interface GalleryItem {
  id: string;
  caption: string;
  image: string;
  imageAlt: string;
  featured: boolean;
  aspect: "portrait" | "landscape" | "square";
}

export const SITE: SiteConfig = {
  name: "Signature Cafe Delhi",
  shortName: "Signature",
  tagline: "Rooftop over the Yamuna, facing the Signature Bridge.",
  domain: "https://signaturecafedelhi.com",
  locale: "en_IN",
  address: {
    line1: "Wongdhen House-15, 15A",
    line2: "New Aruna Nagar, Majnu Ka Tilla",
    cityPostal: "Delhi 110054",
    full: "Wongdhen House-15, 15A, New Aruna Nagar, Majnu Ka Tilla, Delhi 110054",
    rooftopNote: "Rooftop & indoor seating",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Signature+Cafe+Wongdhen+House+15+15A+New+Aruna+Nagar+Majnu+Ka+Tilla+Delhi+110054",
    coordinates: {
      lat: 28.702755,
      lng: 77.228827,
    },
  },
  hours: {
    display: "8:00 AM – 10:00 PM",
    days: "Every day",
    opens: "08:00",
    closes: "22:00",
    footnote: "Holiday hours subject to confirmation.",
  },
  costAnchor: "Approx. ₹1,200 for two",
  phoneDisplay: "CONFIRM_ME",
  phoneHref: null,
  whatsappHref: null,
  isPhoneConfirmed: false,
  zomatoUrl: null,
  instagramHandle: "@signaturecafedelhi",
  instagramUrl: "https://www.instagram.com/signaturecafedelhi/",
  ctaLabels: {
    reserve: "Reserve a Table",
    menu: "See the Menu",
    directions: "Get Directions",
    call: "Call the Cafe",
    gallery: "See the Space",
    instagram: "Follow on Instagram",
  },
  nav: [
    { label: "Menu", href: "/menu" },
    { label: "Gallery", href: "/gallery" },
    { label: "Visit", href: "/visit" },
  ],
  footerNote: "Open daily, 8:00 AM – 10:00 PM. Majnu Ka Tilla, Delhi.",
  /** Signature pun instance 2 of 2 (Footer only). */
  footerPunLine: "Signed, from the rooftop.",
};

export const HERO_COPY = {
  eyebrow: "// MAJNU KA TILLA · DELHI 110054",
  headline: "Time moves slower up here.",
  subtitle:
    "A rooftop over the Yamuna, facing the Signature Bridge — Tibetan breakfast at dawn, fairy lights by dark.",
  /** Signature pun instance 1 of 2 (Hero only). */
  punLine: "Our signature is written in lights. Theirs is written in steel.",
  primaryCta: SITE.ctaLabels.menu,
  secondaryCta: SITE.ctaLabels.reserve,
  scrollHint: "Scroll past dusk",
} as const;

export const SCROLL_STORY_STATES: readonly ScrollStoryState[] = [
  {
    id: "arrival",
    range: [0.0, 0.3],
    label: "// 04:30 PM — THE ARRIVAL",
    line: "Soft light off the water. First chair by the rail.",
    caption: "Yamuna breeze. Marble tabletops still cool in the shade.",
  },
  {
    id: "golden-hour",
    range: [0.3, 0.68],
    label: "// GOLDEN HOUR — THE VIEW",
    line: "Come for the view. Stay for the table.",
    caption: "Steel cables catch the last sun. Steam rising from kothey.",
  },
  {
    id: "after-dark",
    range: [0.68, 1.0],
    label: "// AFTER DARK — SIGNATURE",
    line: "Tonight, above the Yamuna.",
    caption: "Warm bulbs overhead. The bridge lit white across the river.",
  },
] as const;

export const ESSENCE_COPY = {
  eyebrow: "// THE PLACE",
  manifesto:
    "Good things happen around a table with a view. Sushi and kothey, butter tea and cold coffee, a bridge lighting up outside — Signature is Majnu Ka Tilla's slow rooftop, open from first breakfast to last fairy light.",
  metaLine: "8:00 AM – 10:00 PM daily · Approx. ₹1,200 for two",
} as const;

export const MARQUEE_ITEMS: readonly string[] = [
  "SUSHI",
  "KOTHEY",
  "SMASH BURGERS",
  "BUTTER TEA",
  "COLD COFFEE",
  "TIRAMISU",
  "LIVE MUSIC",
] as const;

export const MENU_CATEGORY_LINKS: readonly MenuCategoryLink[] = [
  {
    slug: "soups-salads",
    label: "Soups & Salads",
    href: "/menu/soups-salads",
    shortNote: "Warm bowls and crisp plates.",
  },
  {
    slug: "appetizers",
    label: "Appetizers",
    href: "/menu/appetizers",
    shortNote: "Small plates made for the middle of the table.",
  },
  {
    slug: "pizza-pasta",
    label: "Pizza & Pasta",
    href: "/menu/pizza-pasta",
    shortNote: "Wood-blistered slices and slow sauces.",
  },
  {
    slug: "burgers-sandwiches",
    label: "Burgers & Sandwiches",
    href: "/menu/burgers-sandwiches",
    shortNote: "Pressed hot and built to share.",
  },
  {
    slug: "momos-dumplings",
    label: "Momos & Dumplings",
    href: "/menu/momos-dumplings",
    shortNote: "Steamed, pan-seared, and brought straight from the pot.",
  },
  {
    slug: "sushi",
    label: "Sushi",
    href: "/menu/sushi",
    shortNote: "Cold rolls beside hot chutney.",
  },
  {
    slug: "desserts",
    label: "Desserts",
    href: "/menu/desserts",
    shortNote: "Warm stacks, cold cream, last spoonfuls.",
  },
  {
    slug: "drinks",
    label: "Drinks",
    href: "/menu/drinks",
    shortNote: "Butter tea, cold coffee, and tall shakes.",
  },
] as const;

export const CHAPTERS: readonly ChapterItem[] = [
  {
    index: "01",
    id: "rooftop",
    eyebrow: "// THE ROOFTOP",
    headline: "A rail above the river.",
    body: "Step out of the narrow lanes of New Aruna Nagar and up into open sky. The Yamuna widens below the parapet. Across the bank, the steel pylon of the bridge holds the horizon while you take the corner seat.",
    image: "/images/chapter-rooftop.png",
    imageAlt:
      "Rooftop terrace seating overlooking the Yamuna River and the illuminated Signature Bridge at dusk",
  },
  {
    index: "02",
    id: "kitchen",
    eyebrow: "// THE KITCHEN",
    headline: "Nobody has to compromise.",
    body: "One table wants kothey momos and butter tea. Another wants sushi, pasta, and a smash burger. The kitchen sends it all out together, unhurried, while the light shifts over the water.",
    image: "/images/chapter-kitchen.png",
    imageAlt:
      "Shared rooftop table spread with kothey momos, sushi, pasta, and iced coffee on pale marble",
    showCuisineChips: true,
  },
  {
    index: "03",
    id: "tonight",
    eyebrow: "// TONIGHT",
    headline: "8 AM coffee. 8 PM fairy lights.",
    body: "Come early for quiet sunlight, breakfast plates, and a clear view across the bank. Come back after sundown when the blue booths glow, the fairy lights switch on, and the river goes dark under the bridge.",
    image: "/images/chapter-tonight.png",
    imageAlt:
      "Evening rooftop cafe scene lit by warm overhead fairy lights with the bridge glowing in the distance",
    footnote: "Live music on select evenings and weekends — schedule subject to confirmation.",
  },
] as const;

export const SIGNATURE_PLATES: readonly SignaturePlate[] = [
  {
    id: "lamb-smash-burger",
    slug: "lachha-paratha-mushroom-smash-burger",
    name: "Lamb Smash Burger",
    menuCategory: "burgers-sandwiches",
    note: "Crisp seared edges on a warm toasted bun.",
    image: "/images/dish-lamb-smash-burger.png",
    imageAlt: "Lamb smash burger served warm on a ceramic plate",
  },
  {
    id: "kothey-momos",
    slug: "kothey-momos",
    name: "Kothey Momos",
    menuCategory: "momos-dumplings",
    note: "Golden-bottomed half-fried dumplings, steam inside.",
    image: "/images/dish-kothey-momos.png",
    imageAlt: "Pan-seared kothey momos plated with red chili chutney",
  },
  {
    id: "vodka-stracciatella-pasta",
    slug: "vodka-stracciatella-pasta",
    name: "Vodka Stracciatella Pasta",
    menuCategory: "pizza-pasta",
    note: "Silky tomato cream finished with cool stracciatella.",
    image: "/images/dish-vodka-pasta.png",
    imageAlt: "Vodka stracciatella pasta in a shallow ceramic bowl",
  },
  {
    id: "nutella-pancakes",
    slug: "nutella-pancakes",
    name: "Nutella Pancakes",
    menuCategory: "desserts",
    note: "Warm stacked pancakes built for two forks.",
    image: "/images/dish-nutella-pancakes.png",
    imageAlt: "Stack of warm Nutella pancakes on a pale marble tabletop",
  },
  {
    id: "cheese-fondue",
    slug: "cheese-fondue",
    name: "Cheese Fondue",
    menuCategory: "appetizers",
    note: "Slow-melted pot at the center of the table.",
    image: "/images/dish-cheese-fondue.png",
    imageAlt: "Warm cheese fondue pot with dippers ready to share",
  },
  {
    id: "peanut-butter-brownie-shake",
    slug: "peanut-butter-brownie-shake",
    name: "Peanut Butter Brownie Shake",
    menuCategory: "drinks",
    note: "Thick, cold, and poured tall for golden hour.",
    image: "/images/dish-pb-brownie-shake.png",
    imageAlt: "Tall glass of peanut butter brownie shake on marble",
  },
] as const;

export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: "blue-booths",
    caption: "BLUE BOOTHS",
    image: "/images/gallery-blue-booths.png",
    imageAlt: "Indoor cafe seating with deep blue upholstered booths",
    featured: true,
    aspect: "portrait",
  },
  {
    id: "green-wall",
    caption: "THE GREEN WALL",
    image: "/images/gallery-green-wall.png",
    imageAlt: "Indoor green botanical wall beside warm cafe tables",
    featured: true,
    aspect: "portrait",
  },
  {
    id: "gold-light",
    caption: "GOLD LIGHT",
    image: "/images/gallery-gold-light.png",
    imageAlt: "Warm golden pendant and afternoon light across cafe interiors",
    featured: true,
    aspect: "portrait",
  },
  {
    id: "rooftop-rail",
    caption: "ROOFTOP RAIL",
    image: "/images/chapter-rooftop.png",
    imageAlt: "Open-air rooftop terrace facing the Yamuna River and bridge",
    featured: false,
    aspect: "landscape",
  },
  {
    id: "after-dark",
    caption: "AFTER DARK",
    image: "/images/conversion-night.png",
    imageAlt: "Signature Cafe rooftop glowing with fairy lights at night",
    featured: false,
    aspect: "landscape",
  },
  {
    id: "the-table",
    caption: "THE TABLE",
    image: "/images/chapter-kitchen.png",
    imageAlt: "Plates spread across pale marble on the rooftop terrace",
    featured: false,
    aspect: "square",
  },
] as const;

export const FEATURED_GALLERY_ITEMS: readonly GalleryItem[] = GALLERY_ITEMS.filter(
  (item) => item.featured,
);

export const CONVERSION_BAND_COPY = {
  eyebrow: "// COME UP",
  headline: "Save yourself the corner seat.",
  body: "Walk in for morning coffee or aim for the hour before dark. We are open every day in Majnu Ka Tilla.",
  image: "/images/conversion-night.png",
  imageAlt: "Night view from the rooftop terrace facing the lit Signature Bridge",
  primaryCta: SITE.ctaLabels.directions,
  secondaryCta: SITE.ctaLabels.menu,
  phonePendingNote: "Direct booking line coming soon — walk-ins welcome daily.",
  costNote: SITE.costAnchor,
} as const;

export const VISIT_PAGE_COPY = {
  eyebrow: "// VISIT",
  title: "Find the rooftop.",
  intro:
    "Inside New Aruna Nagar, Majnu Ka Tilla. Look up for the river edge and follow the stairs to open air.",
  hoursHeading: "Hours",
  addressHeading: "Address",
  costHeading: "Typical table",
  contactHeading: "Phone & bookings",
  phonePendingCopy:
    "Our direct line is being confirmed before we list it here. Walk in between 8:00 AM and 10:00 PM or message us on Instagram.",
  directionsCta: SITE.ctaLabels.directions,
  instagramCta: SITE.ctaLabels.instagram,
  menuCta: SITE.ctaLabels.menu,
} as const;

export const MENU_PAGE_COPY = {
  eyebrow: "// THE MENU",
  title: "From butter tea to smash burgers.",
  intro:
    "Order for the table, not just yourself. Browse by kitchen section below.",
  searchPlaceholder: "Search dishes or drinks",
  qrBanner: "Seated at the table? Bookmark this page — no PDFs, no pinch-to-zoom.",
  costNote: SITE.costAnchor,
} as const;

export const GALLERY_PAGE_COPY = {
  eyebrow: "// GALLERY",
  title: "Inside and overhead.",
  intro:
    "Blue booths, marble, steam off the plates, and the steel arch across the river.",
} as const;

export const QR_PAGE_COPY = {
  eyebrow: "// TABLE QR",
  title: "Scan for the menu.",
  intro: "Fast mobile menu designed for bright afternoons and dark rooftops.",
  cta: SITE.ctaLabels.menu,
} as const;
