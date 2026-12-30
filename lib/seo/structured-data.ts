import { SITE } from "../../content/site";
import { VERIFIED_BUSINESS_INFO } from "../../content/verified-business-info";
import type { MenuCategory, MenuItem } from "../menu/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_SITE_DESCRIPTION } from "./metadata";

/**
 * Permitted culinary dish names containing spirits strictly as a cooked sauce
 * ingredient (not an alcoholic beverage).
 */
const PERMITTED_DISH_NAME_RE =
  /\bvodka\s+stracciatella\s+pasta\b|\bpenne\s+alla\s+vodka\b|\bvodka\s+pasta\b/i;

const ALCOHOL_KEYWORD_RE =
  /\b(alcohol|alcoholic|beer|beers|wine|wines|vodka|whisky|whiskey|rum|gin|cocktail|cocktails|liquor|tequila|scotch|champagne|prosecco|bourbon|brandy|sangria|pint|draught|draft beer|booze|bar menu|spirits)\b/i;

function isPlaceholder(value: unknown): boolean {
  if (typeof value !== "string") return true;
  const trimmed = value.trim();
  return (
    trimmed.length === 0 ||
    trimmed.toUpperCase().includes("CONFIRM_ME") ||
    trimmed.toUpperCase().includes("[CONFIRM]")
  );
}

function isAlcoholRelated(nameOrSlug: string | undefined, extraParts: Array<string | undefined>): boolean {
  if (typeof nameOrSlug === "string" && PERMITTED_DISH_NAME_RE.test(nameOrSlug)) {
    return false;
  }
  const allParts = [nameOrSlug, ...extraParts];
  return allParts.some((part) => typeof part === "string" && ALCOHOL_KEYWORD_RE.test(part));
}

function normalizeBaseUrl(): string {
  return SITE.domain.replace(/\/+$/, "");
}

function resolveConfirmedTelephone(): string | undefined {
  const publicPhoneAllowed: boolean = VERIFIED_BUSINESS_INFO.contactAudit.publicPhoneAllowed;
  if (!SITE.isPhoneConfirmed || !publicPhoneAllowed) {
    return undefined;
  }
  if (isPlaceholder(SITE.phoneDisplay)) {
    return undefined;
  }
  return SITE.phoneDisplay.trim();
}

function resolveSameAs(): string[] {
  const candidates: Array<string | null | undefined> = [
    SITE.instagramUrl,
    SITE.zomatoUrl,
  ];
  return Array.from(
    new Set(
      candidates.filter(
        (link): link is string =>
          typeof link === "string" &&
          !isPlaceholder(link) &&
          (link.startsWith("https://") || link.startsWith("http://")),
      ),
    ),
  );
}

function formatRupeePrice(priceInPaise: number): string {
  const rupees = priceInPaise / 100;
  return Number.isInteger(rupees) ? String(rupees) : rupees.toFixed(2);
}

/**
 * Generates Restaurant JSON-LD strictly from verified business data.
 *
 * Truth guardrails:
 * - OMITS `telephone` while `SITE.isPhoneConfirmed === false` (or `CONFIRM_ME`).
 * - NEVER emits `aggregateRating` or fake reviews.
 * - NEVER advertises alcohol or bar service.
 */
export function getRestaurantJsonLd(): Record<string, unknown> {
  const baseUrl = normalizeBaseUrl();
  const confirmedPhone = resolveConfirmedTelephone();
  const sameAs = resolveSameAs();
  const { address, hours } = SITE;

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    "@id": `${baseUrl}/#restaurant`,
    name: SITE.name,
    description: DEFAULT_SITE_DESCRIPTION,
    url: `${baseUrl}/`,
    image: `${baseUrl}${DEFAULT_OG_IMAGE}`,
    hasMenu: `${baseUrl}/menu`,
    hasMap: address.mapsUrl,
    acceptsReservations: true,
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    servesCuisine: ["Cafe", "Tibetan", "Italian", "Japanese", "Continental", "Coffee & Beverages"],
    address: {
      "@type": "PostalAddress",
      streetAddress: `${address.line1}, ${address.line2}`,
      addressLocality: "New Delhi",
      addressRegion: "Delhi",
      postalCode: VERIFIED_BUSINESS_INFO.address.postalCode,
      addressCountry: VERIFIED_BUSINESS_INFO.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: address.coordinates.lat,
      longitude: address.coordinates.lng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [...VERIFIED_BUSINESS_INFO.hours.daysOfWeek],
        opens: hours.opens,
        closes: hours.closes,
      },
    ],
  };

  if (confirmedPhone) {
    data.telephone = confirmedPhone;
  }

  if (sameAs.length > 0) {
    data.sameAs = sameAs;
  }

  return data;
}

/**
 * Generates Schema.org Menu JSON-LD strictly excluding alcohol categories and items.
 * Permits cooked sauce dish names like "Vodka Stracciatella Pasta".
 */
export function getMenuJsonLd(
  categories: readonly Pick<MenuCategory, "id" | "slug" | "name" | "description" | "isActive">[],
  items: readonly Pick<
    MenuItem,
    | "slug"
    | "name"
    | "description"
    | "categoryId"
    | "subcategory"
    | "priceInPaise"
    | "dietaryType"
    | "tags"
    | "availability"
  >[],
): Record<string, unknown> {
  const baseUrl = normalizeBaseUrl();

  const safeCategories = categories.filter(
    (category) =>
      category.isActive &&
      !isAlcoholRelated(category.name, [category.slug, category.description]),
  );

  const safeCategoryIds = new Set(safeCategories.map((c) => c.id));
  const safeItems = items.filter((item) => {
    if (item.availability !== "available") return false;
    if (!safeCategoryIds.has(item.categoryId)) return false;
    return !isAlcoholRelated(item.name, [
      item.slug,
      item.description,
      item.subcategory,
      ...(item.tags ?? []),
    ]);
  });

  const sections = safeCategories
    .map((category) => {
      const sectionItems = safeItems.filter((item) => item.categoryId === category.id);
      if (sectionItems.length === 0) return null;

      return {
        "@type": "MenuSection",
        name: category.name,
        ...(category.description ? { description: category.description } : {}),
        hasMenuItem: sectionItems.map((item) => {
          const suitableForDiet =
            item.dietaryType === "vegan"
              ? "https://schema.org/VeganDiet"
              : item.dietaryType === "vegetarian"
                ? "https://schema.org/VegetarianDiet"
                : undefined;

          return {
            "@type": "MenuItem",
            name: item.name,
            ...(item.description ? { description: item.description } : {}),
            ...(item.priceInPaise > 0
              ? {
                  offers: {
                    "@type": "Offer",
                    price: formatRupeePrice(item.priceInPaise),
                    priceCurrency: "INR",
                  },
                }
              : {}),
            ...(suitableForDiet ? { suitableForDiet } : {}),
          };
        }),
      };
    })
    .filter((section): section is NonNullable<typeof section> => section !== null);

  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": `${baseUrl}/menu#menu`,
    name: `${SITE.name} Menu`,
    url: `${baseUrl}/menu`,
    inLanguage: "en-IN",
    hasMenuSection: sections,
  };
}
