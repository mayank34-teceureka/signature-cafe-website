/**
 * Internal single source of truth for Signature Cafe Delhi business facts.
 *
 * DO NOT render fields marked `visibility: "internal"` or unconfirmed values
 * directly in public UI. Public-facing copy and null-gated links live in
 * `content/site.ts`.
 */

export type VerificationStatus = "verified" | "confirm" | "conflict" | "missing";

export type FieldVisibility = "public" | "public_flagged" | "internal";

export interface ConfirmItem {
  id: string;
  field: string;
  status: Exclude<VerificationStatus, "verified">;
  visibility: FieldVisibility;
  currentNote: string;
  actionRequired: string;
  owner: "Cafe Manager" | "Owner" | "Tech / Ops";
  priority: "P0" | "P1" | "P2";
}

export interface VerifiedAddress {
  building: string;
  street: string;
  neighborhood: string;
  city: string;
  postalCode: string;
  country: string;
  formatted: string;
  rooftopFloor: string | null;
  coordinates: {
    lat: number;
    lng: number;
    pinStatus: VerificationStatus;
  };
  mapsSearchUrl: string;
}

export interface OperatingHours {
  display: string;
  opens: string;
  closes: string;
  days: string;
  daysOfWeek: readonly string[];
  holidayNote: string;
  status: VerificationStatus;
}

export interface InternalContactAudit {
  status: "conflict";
  publicPhoneAllowed: false;
  candidateNumbers: readonly string[];
  note: string;
}

export interface InternalSocialAudit {
  handle: string;
  profileUrl: string;
  approxFollowersInternalNote: string;
  followerCountPublic: false;
  status: VerificationStatus;
}

export interface InternalRatingsAudit {
  publishPublicly: false;
  platforms: readonly ("Google" | "Zomato" | "Justdial")[];
  note: string;
}

export interface VerifiedBusinessInfo {
  name: string;
  shortName: string;
  setting: string;
  landmarks: readonly string[];
  address: VerifiedAddress;
  hours: OperatingHours;
  costAnchor: {
    display: string;
    status: VerificationStatus;
    note: string;
  };
  contactAudit: InternalContactAudit;
  socialAudit: InternalSocialAudit;
  ratingsAudit: InternalRatingsAudit;
  delivery: {
    zomatoUrl: string | null;
    status: VerificationStatus;
  };
  transit: {
    nearestMetro: null;
    status: "missing";
    note: string;
  };
  liveMusic: {
    generalNote: string;
    scheduleConfirmed: false;
    status: VerificationStatus;
  };
  alcoholPolicy: {
    mentionInPublicCopy: false;
    note: string;
  };
  unverifiedExcludedFields: readonly string[];
  confirmItems: readonly ConfirmItem[];
}

export const CONFIRM_ITEMS: readonly ConfirmItem[] = [
  {
    id: "phone-number",
    field: "Primary telephone number",
    status: "conflict",
    visibility: "internal",
    currentNote:
      "Two conflicting phone numbers appeared across research sources: +91 81301 07523 and +91 84488 21008. Public SITE exports phoneDisplay: 'CONFIRM_ME' and phoneHref: null until resolved.",
    actionRequired:
      "Call both numbers with the owner, confirm which line answers at the cafe desk, and update SITE.phoneDisplay, SITE.phoneHref, and SITE.isPhoneConfirmed.",
    owner: "Owner",
    priority: "P0",
  },
  {
    id: "whatsapp-number",
    field: "WhatsApp reservation link",
    status: "confirm",
    visibility: "internal",
    currentNote:
      "Public SITE keeps whatsappHref: null while the primary phone number conflict is unresolved.",
    actionRequired:
      "Confirm whether WhatsApp Business is active on the verified number and approve pre-filled reservation message copy.",
    owner: "Cafe Manager",
    priority: "P0",
  },
  {
    id: "printed-menu-and-prices",
    field: "Full menu catalog, dietary tags & INR prices",
    status: "missing",
    visibility: "internal",
    currentNote:
      "Homepage signature plates intentionally omit prices until verified against the current dine-in menu.",
    actionRequired:
      "Collect a dated photo or export of the current printed/POS menu including exact item names, veg/non-veg status, allergens, and INR prices.",
    owner: "Cafe Manager",
    priority: "P0",
  },
  {
    id: "entrance-coordinates",
    field: "Map pin & pedestrian entrance coordinates",
    status: "confirm",
    visibility: "internal",
    currentNote:
      "Working coordinates recorded as 28.702755, 77.228827 inside New Aruna Nagar, Majnu Ka Tilla.",
    actionRequired:
      "Stand at the Wongdhen House-15, 15A entrance and verify the Google Maps pin lands on the exact lane entrance rather than the outer ring road.",
    owner: "Cafe Manager",
    priority: "P1",
  },
  {
    id: "rooftop-floor",
    field: "Rooftop floor number & lift access",
    status: "confirm",
    visibility: "public_flagged",
    currentNote:
      "Setting is confirmed as rooftop plus indoor overlooking the Yamuna River and Signature Bridge; exact floor number is unconfirmed.",
    actionRequired:
      "Confirm floor number, stair count, and whether an elevator serves the rooftop for /visit wayfinding notes.",
    owner: "Cafe Manager",
    priority: "P1",
  },
  {
    id: "cost-for-two",
    field: "Cost anchor for two",
    status: "confirm",
    visibility: "public_flagged",
    currentNote:
      "Displayed conservatively as 'Approx. ₹1,200 for two' and flagged for owner confirmation.",
    actionRequired:
      "Verify average two-person check size against current menu pricing and clarify whether GST/service charge is included.",
    owner: "Owner",
    priority: "P1",
  },
  {
    id: "holiday-hours",
    field: "Holiday & seasonal operating hours",
    status: "confirm",
    visibility: "public_flagged",
    currentNote:
      "Daily hours recorded as 8:00 AM – 10:00 PM every day; holiday exceptions are unconfirmed.",
    actionRequired:
      "Confirm hours for national holidays, Diwali, Holi, Losar, and last-order cutoff time for the kitchen.",
    owner: "Cafe Manager",
    priority: "P1",
  },
  {
    id: "nearest-metro",
    field: "Nearest metro station & walking note",
    status: "missing",
    visibility: "internal",
    currentNote:
      "Intentionally omitted from public copy until verified so visitors are not directed to the wrong station or exit gate.",
    actionRequired:
      "Confirm the exact metro station, recommended exit gate, and realistic auto/walking time to Majnu Ka Tilla.",
    owner: "Cafe Manager",
    priority: "P1",
  },
  {
    id: "live-music-schedule",
    field: "Live music days & times",
    status: "confirm",
    visibility: "public_flagged",
    currentNote:
      "Live music is referenced as part of evening/weekend atmosphere with schedule explicitly marked subject to confirmation.",
    actionRequired:
      "Confirm recurring nights, set times, acoustic/band setup, and whether any minimum spend or cover applies.",
    owner: "Cafe Manager",
    priority: "P1",
  },
  {
    id: "zomato-delivery-url",
    field: "Official Zomato / delivery listing URL",
    status: "missing",
    visibility: "internal",
    currentNote:
      "Exported as zomatoUrl: null in content/site.ts so the UI slot stays hidden until confirmed.",
    actionRequired:
      "Provide the canonical Zomato dine-in or ordering URL (and Swiggy/Dineout if active).",
    owner: "Owner",
    priority: "P2",
  },
  {
    id: "reservation-partner",
    field: "Table reservation channel",
    status: "confirm",
    visibility: "internal",
    currentNote:
      "No third-party booking engine URL is confirmed yet; reservation actions should fall back to walk-in/phone notice until set.",
    actionRequired:
      "Decide whether bookings route through WhatsApp, direct phone, or a booking partner widget.",
    owner: "Owner",
    priority: "P1",
  },
  {
    id: "instagram-follower-count",
    field: "Instagram follower count (@signaturecafedelhi)",
    status: "confirm",
    visibility: "internal",
    currentNote:
      "Roughly 8.2K followers noted during initial research. Internal reference only; do NOT display publicly.",
    actionRequired:
      "Re-check handle ownership and official profile URL before launch; keep follower counts out of static copy.",
    owner: "Tech / Ops",
    priority: "P2",
  },
  {
    id: "external-ratings",
    field: "Third-party ratings (Google, Zomato, Justdial)",
    status: "confirm",
    visibility: "internal",
    currentNote:
      "No star ratings or review counts are displayed publicly until a live, attributed review policy is approved.",
    actionRequired:
      "Audit official Google Business Profile ownership and decide whether to link directly to reviews instead of hard-coding numbers.",
    owner: "Tech / Ops",
    priority: "P2",
  },
  {
    id: "beverage-and-license-policy",
    field: "Beverage license & public drink list",
    status: "confirm",
    visibility: "internal",
    currentNote:
      "Public copy excludes all references to alcoholic beverages. Only dish names such as Vodka Stracciatella Pasta appear.",
    actionRequired:
      "Confirm current beverage policy and licensing documentation with the owner before adding any drinks outside cafe/zero-proof listings.",
    owner: "Owner",
    priority: "P0",
  },
  {
    id: "service-charge-and-taxes",
    field: "GST & service charge disclosure",
    status: "missing",
    visibility: "internal",
    currentNote: "No tax or service charge footnote is currently published.",
    actionRequired:
      "Confirm GST percentage and whether any optional service charge applies to dine-in tables.",
    owner: "Owner",
    priority: "P1",
  },
  {
    id: "owner-and-brand-assets",
    field: "Official logo, founding year, email & photo rights",
    status: "missing",
    visibility: "internal",
    currentNote:
      "Founding year, chef names, and official email are intentionally omitted because they are unverified.",
    actionRequired:
      "Collect vector logo, official contact email, press/event inquiry contact, and approval for final shoot photography.",
    owner: "Owner",
    priority: "P2",
  },
  {
    id: "parking-and-lane-access",
    field: "Parking & peak-hour access notes",
    status: "missing",
    visibility: "internal",
    currentNote: "No parking claim is published on the site.",
    actionRequired:
      "Confirm nearest paid/public parking area and realistic drop-off guidance for cabs arriving at Majnu Ka Tilla.",
    owner: "Cafe Manager",
    priority: "P2",
  },
] as const;

export const VERIFIED_BUSINESS_INFO: VerifiedBusinessInfo = {
  name: "Signature Cafe Delhi",
  shortName: "Signature",
  setting: "Rooftop (floor [CONFIRM]) and indoor seating overlooking the Yamuna River and Signature Bridge",
  landmarks: ["Yamuna River", "Signature Bridge", "Majnu Ka Tilla", "New Aruna Nagar"],
  address: {
    building: "Wongdhen House-15, 15A",
    street: "New Aruna Nagar",
    neighborhood: "Majnu Ka Tilla",
    city: "Delhi",
    postalCode: "110054",
    country: "IN",
    formatted: "Wongdhen House-15, 15A, New Aruna Nagar, Majnu Ka Tilla, Delhi 110054",
    rooftopFloor: null,
    coordinates: {
      lat: 28.702755,
      lng: 77.228827,
      pinStatus: "confirm",
    },
    mapsSearchUrl:
      "https://www.google.com/maps/search/?api=1&query=Signature+Cafe+Wongdhen+House+15+15A+New+Aruna+Nagar+Majnu+Ka+Tilla+Delhi+110054",
  },
  hours: {
    display: "8:00 AM – 10:00 PM",
    opens: "08:00",
    closes: "22:00",
    days: "Every day",
    daysOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    holidayNote: "Holiday hours subject to confirmation.",
    status: "confirm",
  },
  costAnchor: {
    display: "Approx. ₹1,200 for two",
    status: "confirm",
    note: "Flagged [CONFIRM] against current printed menu and tax/service-charge policy.",
  },
  contactAudit: {
    status: "conflict",
    publicPhoneAllowed: false,
    candidateNumbers: ["+91 81301 07523", "+91 84488 21008"],
    note: "Conflicting phone numbers exist in external listings. Keep public links null until owner confirms.",
  },
  socialAudit: {
    handle: "@signaturecafedelhi",
    profileUrl: "https://www.instagram.com/signaturecafedelhi/",
    approxFollowersInternalNote: "~8.2K followers observed during research [CONFIRM — internal only, do not display]",
    followerCountPublic: false,
    status: "confirm",
  },
  ratingsAudit: {
    publishPublicly: false,
    platforms: ["Google", "Zomato", "Justdial"],
    note: "External platform ratings are strictly internal reference only and must not appear in public UI.",
  },
  delivery: {
    zomatoUrl: null,
    status: "missing",
  },
  transit: {
    nearestMetro: null,
    status: "missing",
    note: "Do not publish a metro station or walking distance until verified on-site.",
  },
  liveMusic: {
    generalNote: "Live music on select evenings and weekends — schedule subject to confirmation.",
    scheduleConfirmed: false,
    status: "confirm",
  },
  alcoholPolicy: {
    mentionInPublicCopy: false,
    note: "No alcohol claims anywhere in public copy. Vodka stracciatella pasta is permitted solely as a dish name.",
  },
  unverifiedExcludedFields: [
    "Individual dish prices",
    "Promotional offers or discounts",
    "Founding year / establishment date",
    "Chef or owner names",
    "Nearest metro station and exit gate",
    "Third-party star ratings and review counts",
    "Instagram follower count",
    "Alcoholic beverage listings or claims",
    "Exact rooftop floor number",
    "Live music fixed weekly timetable",
  ],
  confirmItems: CONFIRM_ITEMS,
};

export function getOpenConfirmItems(): readonly ConfirmItem[] {
  return CONFIRM_ITEMS;
}

export function getConfirmItemCount(): number {
  return CONFIRM_ITEMS.length;
}

export function getConfirmItemsByPriority(
  priority: ConfirmItem["priority"],
): readonly ConfirmItem[] {
  return CONFIRM_ITEMS.filter((item) => item.priority === priority);
}
