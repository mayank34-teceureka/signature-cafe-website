import type { MenuItem } from "./schema";

export type MenuDietaryFilter = "all" | "veg" | "non-veg";

export interface MenuFilterOptions {
  query?: string;
  dietary?: MenuDietaryFilter;
  bestsellersOnly?: boolean;
  breakfastOnly?: boolean;
  categoryId?: string | null;
}

/**
 * Pure, side-effect-free menu filter function suitable for SSR, client UI, and unit tests.
 * Dietary note: "veg" matches ONLY explicitly vegetarian/vegan items (never "unknown" or "egg").
 */
export function filterMenuItems(
  items: readonly MenuItem[],
  filters: MenuFilterOptions = {}
): MenuItem[] {
  const {
    query = "",
    dietary = "all",
    bestsellersOnly = false,
    breakfastOnly = false,
    categoryId = null,
  } = filters;

  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    if (categoryId && categoryId !== "all" && item.categoryId !== categoryId) {
      return false;
    }

    if (dietary === "veg") {
      if (item.dietaryType !== "vegetarian" && item.dietaryType !== "vegan") {
        return false;
      }
    } else if (dietary === "non-veg") {
      if (item.dietaryType !== "non-vegetarian") {
        return false;
      }
    }

    if (bestsellersOnly) {
      if (!item.tags?.includes("bestseller")) {
        return false;
      }
    }

    if (breakfastOnly) {
      const sub = item.subcategory?.toLowerCase() ?? "";
      if (sub !== "breakfast" && !sub.includes("breakfast")) {
        return false;
      }
    }

    if (normalizedQuery.length > 0) {
      const haystack = [
        item.name,
        item.description ?? "",
        item.subcategory ?? "",
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Validates a QR table query parameter (positive integer between 1 and 99).
 * Returns null for any invalid input so malformed values are silently ignored.
 */
export function parseTableNumber(
  raw: string | string[] | null | undefined
): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const trimmed = value.trim();
  if (!/^\d{1,2}$/.test(trimmed)) return null;
  const num = Number.parseInt(trimmed, 10);
  if (!Number.isInteger(num) || num < 1 || num > 99) return null;
  return num;
}

/**
 * Determines whether a dish should display subtle CSS steam particles in the detail modal.
 */
export function isHotMenuItem(item: MenuItem): boolean {
  const sub = item.subcategory?.toLowerCase() ?? "";
  const name = item.name.toLowerCase();

  if (
    sub.includes("hot beverage") ||
    sub.includes("hot coffee") ||
    sub.includes("tea") ||
    sub.includes("soup")
  ) {
    return true;
  }

  return (
    name.includes("soup") ||
    name.includes("fondue") ||
    name.includes("hot chocolate") ||
    name.includes("espresso") ||
    name.includes("butter tea") ||
    name.includes("momos") ||
    name.includes("dimsum") ||
    name.includes("pasta") ||
    name.includes("seafood boil")
  );
}
