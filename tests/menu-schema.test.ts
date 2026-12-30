import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MenuDatasetSchema } from "../lib/menu/schema";
import { getMenuCategories, getMenuDataset, getMenuItems } from "../lib/menu/queries";

const PERMITTED_DISH_NAME_RE =
  /\bvodka\s+stracciatella\s+pasta\b|\bpenne\s+alla\s+vodka\b|\bvodka\s+pasta\b/i;

const ALCOHOL_PATTERN =
  /\b(alcohol|alcoholic|beer|beers|wine|wines|vodka|whisky|whiskey|rum|gin|cocktail|cocktails|liquor|tequila|scotch|champagne|prosecco|bourbon|brandy|sangria|pint|draught|draft beer|booze|bar menu|spirits)\b/i;

describe("menu schema & dataset integrity", () => {
  const dataset = getMenuDataset();
  const categories = getMenuCategories({ includeInactive: true });
  const items = getMenuItems({ includeUnavailable: true });

  it("passes strict Zod MenuDatasetSchema validation", () => {
    const parsed = MenuDatasetSchema.safeParse(dataset);
    assert.equal(
      parsed.success,
      true,
      parsed.success
        ? ""
        : `Schema validation failed: ${JSON.stringify(parsed.error.issues, null, 2)}`,
    );
  });

  it("contains zero duplicate category or item slugs/IDs", () => {
    const categorySlugs = categories.map((c) => c.slug);
    const categoryIds = categories.map((c) => c.id);
    assert.equal(
      new Set(categorySlugs).size,
      categorySlugs.length,
      "Duplicate category slugs detected",
    );
    assert.equal(
      new Set(categoryIds).size,
      categoryIds.length,
      "Duplicate category IDs detected",
    );

    const itemSlugs = items.map((item) => item.slug);
    const itemIds = items.map((item) => item.id);
    assert.equal(
      new Set(itemSlugs).size,
      itemSlugs.length,
      "Duplicate menu item slugs detected",
    );
    assert.equal(
      new Set(itemIds).size,
      itemIds.length,
      "Duplicate menu item IDs detected",
    );
  });

  it("contains zero alcohol categories or beverages", () => {
    for (const category of categories) {
      const haystack = [category.slug, category.name, category.description]
        .filter((v): v is string => typeof v === "string")
        .join(" ");
      assert.equal(
        ALCOHOL_PATTERN.test(haystack),
        false,
        `Alcohol keyword found in category: ${category.slug}`,
      );
    }

    for (const item of items) {
      if (PERMITTED_DISH_NAME_RE.test(item.name)) {
        continue;
      }
      const haystack = [
        item.slug,
        item.name,
        item.description,
        item.subcategory,
        ...(item.tags ?? []),
      ]
        .filter((v): v is string => typeof v === "string")
        .join(" ");
      assert.equal(
        ALCOHOL_PATTERN.test(haystack),
        false,
        `Alcohol keyword found in item: ${item.name}`,
      );
    }
  });

  it("contains zero orphan categories and zero broken category references", () => {
    assert.ok(categories.length > 0, "Expected at least one menu category");
    assert.ok(items.length > 0, "Expected at least one menu item");

    const categoryIds = new Set(categories.map((c) => c.id));
    const counts = new Map<string, number>();
    for (const id of categoryIds) {
      counts.set(id, 0);
    }

    for (const item of items) {
      assert.ok(
        categoryIds.has(item.categoryId),
        `Menu item "${item.name}" references unknown categoryId "${item.categoryId}"`,
      );
      counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
    }

    for (const [id, count] of counts.entries()) {
      assert.ok(count > 0, `Orphan category detected with 0 items: "${id}"`);
    }
  });

  it("tags unverified draft items with verify-before-launch", () => {
    const flaggedItems = items.filter(
      (item) => item.verificationStatus === "verify-before-launch",
    );
    assert.ok(
      flaggedItems.length > 0,
      "Expected draft/unconfirmed menu items to carry verificationStatus: 'verify-before-launch'",
    );
  });
});
