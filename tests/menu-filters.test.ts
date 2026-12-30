import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filterMenuItems } from "../lib/menu/filters";
import { getMenuCategories, getMenuItems } from "../lib/menu/queries";

describe("menu filtering behavior", () => {
  const items = getMenuItems();
  const categories = getMenuCategories();

  it("filters by free-text search matching item names case-insensitively", () => {
    const target = items[0];
    assert.ok(target, "Expected at least one menu item");
    const token = target.name.split(/\s+/)[0].toLowerCase();

    const results = filterMenuItems(items, { query: token });
    assert.ok(results.length > 0, `Expected search for "${token}" to return results`);
    assert.ok(
      results.some((item) => item.id === target.id),
      `Expected search results to include "${target.name}"`,
    );
  });

  it("filters strictly by veg dietary selection (vegetarian or vegan only)", () => {
    const vegResults = filterMenuItems(items, { dietary: "veg" });
    assert.ok(vegResults.length > 0, "Expected vegetarian/vegan items in dataset");

    for (const item of vegResults) {
      assert.ok(
        item.dietaryType === "vegetarian" || item.dietaryType === "vegan",
        `Non-veg/egg/unknown item leaked into veg filter: ${item.name} (${item.dietaryType})`,
      );
    }
  });

  it("filters strictly by non-veg dietary selection", () => {
    const nonVegResults = filterMenuItems(items, { dietary: "non-veg" });
    for (const item of nonVegResults) {
      assert.equal(
        item.dietaryType,
        "non-vegetarian",
        `Non-matching item leaked into non-veg filter: ${item.name} (${item.dietaryType})`,
      );
    }
  });

  it("filters bestsellers strictly by 'bestseller' tag", () => {
    const results = filterMenuItems(items, { bestsellersOnly: true });
    assert.ok(Array.isArray(results));
    for (const item of results) {
      assert.ok(
        item.tags?.includes("bestseller"),
        `Item without bestseller tag leaked into bestseller filter: ${item.name}`,
      );
    }
  });

  it("filters breakfast items by subcategory", () => {
    const results = filterMenuItems(items, { breakfastOnly: true });
    assert.ok(Array.isArray(results));
    for (const item of results) {
      assert.match(
        item.subcategory ?? "",
        /breakfast/i,
        `Non-breakfast item leaked into breakfast filter: ${item.name}`,
      );
    }
  });

  it("filters by explicit categoryId", () => {
    const category = categories[0];
    assert.ok(category, "Expected at least one menu category");

    const results = filterMenuItems(items, { categoryId: category.id });
    assert.ok(results.length > 0, `Expected items in category "${category.id}"`);
    for (const item of results) {
      assert.equal(
        item.categoryId,
        category.id,
        `Item "${item.name}" from "${item.categoryId}" leaked into "${category.id}"`,
      );
    }
  });

  it("returns an empty array cleanly when no item matches", () => {
    const results = filterMenuItems(items, { query: "zzzz-no-such-dish-99999" });
    assert.deepEqual(results, []);
  });
});
