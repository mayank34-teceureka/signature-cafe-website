import rawSeedData from "@/content/menu.seed.json";
import {
  MenuDatasetSchema,
  type MenuCategory,
  type MenuDataset,
  type MenuItem,
} from "./schema";

let cachedDataset: MenuDataset | null = null;

function loadDataset(): MenuDataset {
  if (!cachedDataset) {
    cachedDataset = MenuDatasetSchema.parse(rawSeedData);
  }
  return cachedDataset;
}

export function getMenuDataset(): MenuDataset {
  return loadDataset();
}

export function getMenuCategories(options?: {
  includeInactive?: boolean;
}): MenuCategory[] {
  const { includeInactive = false } = options ?? {};
  return loadDataset()
    .categories.filter((c) => includeInactive || c.isActive)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getMenuItems(options?: {
  includeUnavailable?: boolean;
}): MenuItem[] {
  const { includeUnavailable = true } = options ?? {};
  return loadDataset()
    .items.filter(
      (item) => includeUnavailable || item.availability === "available"
    )
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export function getCategoryBySlug(slug: string): MenuCategory | undefined {
  return loadDataset().categories.find(
    (c) => c.slug === slug || c.id === slug
  );
}

export function getMenuByCategory(categorySlugOrId: string): {
  category: MenuCategory;
  items: MenuItem[];
} | null {
  const category = getCategoryBySlug(categorySlugOrId);
  if (!category) return null;

  const items = getMenuItems({ includeUnavailable: true }).filter(
    (item) => item.categoryId === category.id
  );

  return { category, items };
}

export function getFeaturedMenuItems(limit?: number): MenuItem[] {
  const featured = getMenuItems({ includeUnavailable: true }).filter(
    (item) => item.isFeatured && item.availability === "available"
  );
  return typeof limit === "number" ? featured.slice(0, limit) : featured;
}

export function getMenuItemBySlug(slug: string): MenuItem | undefined {
  return loadDataset().items.find((item) => item.slug === slug);
}

export function getMenuStats(): {
  categoryCount: number;
  itemCount: number;
  availableCount: number;
  soldOutCount: number;
  featuredCount: number;
  verifyBeforeLaunchCount: number;
  minPriceInPaise: number;
  maxPriceInPaise: number;
} {
  const dataset = loadDataset();
  const prices = dataset.items.map((i) => i.priceInPaise);

  return {
    categoryCount: dataset.categories.filter((c) => c.isActive).length,
    itemCount: dataset.items.length,
    availableCount: dataset.items.filter((i) => i.availability === "available")
      .length,
    soldOutCount: dataset.items.filter((i) => i.availability === "sold-out")
      .length,
    featuredCount: dataset.items.filter((i) => i.isFeatured).length,
    verifyBeforeLaunchCount: dataset.items.filter(
      (i) => i.verificationStatus === "verify-before-launch"
    ).length,
    minPriceInPaise: prices.length > 0 ? Math.min(...prices) : 0,
    maxPriceInPaise: prices.length > 0 ? Math.max(...prices) : 0,
  };
}
