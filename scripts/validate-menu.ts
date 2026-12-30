import fs from "node:fs";
import path from "node:path";
import { MenuDatasetSchema, type MenuItem } from "../lib/menu/schema";

const PROJECT_ROOT = process.cwd();
const SEED_PATH = path.join(PROJECT_ROOT, "content", "menu.seed.json");
const PUBLIC_DIR = path.join(PROJECT_ROOT, "public");
const STRICT_PROD = process.env.STRICT_PROD_MENU === "1";

const DRINK_ALCOHOL_PATTERN =
  /\b(beer|wine|whisky|whiskey|rum|gin|tequila|vodka|margarita|mojito\s+with\s+rum|cocktail|bourbon|scotch|champagne|prosecco|brandy|absinthe|martini|negroni|sangria|liquor|alcohol)\b/i;

function main(): void {
  if (!fs.existsSync(SEED_PATH)) {
    console.error(`[validate-menu] FAIL: Missing seed file at ${SEED_PATH}`);
    process.exit(1);
  }

  const rawText = fs.readFileSync(SEED_PATH, "utf-8");
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch (err) {
    console.error("[validate-menu] FAIL: Invalid JSON in content/menu.seed.json");
    console.error(err);
    process.exit(1);
  }

  const result = MenuDatasetSchema.safeParse(parsedJson);
  if (!result.success) {
    console.error("[validate-menu] FAIL: Schema validation errors:");
    for (const issue of result.error.issues) {
      console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }

  const dataset = result.data;
  const errors: string[] = [];
  const warnings: string[] = [];

  // Duplicate category IDs / slugs
  const categoryIds = new Set<string>();
  const categorySlugs = new Set<string>();
  for (const cat of dataset.categories) {
    if (categoryIds.has(cat.id)) {
      errors.push(`Duplicate category id: "${cat.id}"`);
    }
    categoryIds.add(cat.id);

    if (categorySlugs.has(cat.slug)) {
      errors.push(`Duplicate category slug: "${cat.slug}"`);
    }
    categorySlugs.add(cat.slug);
  }

  // Validate items
  const itemIds = new Set<string>();
  const itemSlugs = new Set<string>();
  const verifyCount = { total: 0, outdated: 0 };

  const validateItem = (item: MenuItem): void => {
    if (itemIds.has(item.id)) {
      errors.push(`Duplicate item id: "${item.id}"`);
    }
    itemIds.add(item.id);

    if (itemSlugs.has(item.slug)) {
      errors.push(`Duplicate item slug: "${item.slug}"`);
    }
    itemSlugs.add(item.slug);

    if (!categoryIds.has(item.categoryId)) {
      errors.push(
        `Orphan categoryId "${item.categoryId}" on item "${item.name}" (${item.id})`
      );
    }

    if (!Number.isFinite(item.priceInPaise) || item.priceInPaise <= 0) {
      errors.push(`Missing or zero price on item "${item.name}" (${item.id})`);
    }

    if (item.variants && item.variants.length > 0) {
      const variantIds = new Set<string>();
      for (const variant of item.variants) {
        if (variantIds.has(variant.id)) {
          errors.push(
            `Duplicate variant id "${variant.id}" on item "${item.name}"`
          );
        }
        variantIds.add(variant.id);
        if (!Number.isFinite(variant.priceInPaise) || variant.priceInPaise <= 0) {
          errors.push(
            `Invalid variant price "${variant.label}" on item "${item.name}"`
          );
        }
      }
    }

    if (item.image) {
      if (!item.image.alt || item.image.alt.trim().length === 0) {
        errors.push(`Image missing alt text on item "${item.name}" (${item.id})`);
      }
      const relativeImgPath = item.image.src.replace(/^\/+/, "");
      const absoluteImgPath = path.join(PUBLIC_DIR, relativeImgPath);
      if (!fs.existsSync(absoluteImgPath)) {
        warnings.push(
          `Image file not yet present on disk for "${item.name}": ${item.image.src}`
        );
      }
    }

    if (item.isFeatured && item.availability === "sold-out") {
      errors.push(
        `Featured item "${item.name}" (${item.id}) cannot be marked "sold-out"`
      );
    }

    if (item.categoryId === "drinks") {
      const drinkText = `${item.name} ${item.description ?? ""}`;
      if (DRINK_ALCOHOL_PATTERN.test(drinkText)) {
        errors.push(
          `Potential alcohol reference detected in drink "${item.name}" (${item.id}). Non-alcoholic menu policy.`
        );
      }
    }

    if (item.verificationStatus === "verify-before-launch") {
      verifyCount.total += 1;
    } else if (item.verificationStatus === "outdated") {
      verifyCount.outdated += 1;
    }
  };

  for (const item of dataset.items) {
    validateItem(item);
  }

  if (verifyCount.total > 0) {
    const msg = `${verifyCount.total} of ${dataset.items.length} items marked "verify-before-launch" — confirm prices, dietary labels & availability with cafe before launch.`;
    if (STRICT_PROD) {
      errors.push(`STRICT_PROD_MENU=1: ${msg}`);
    } else {
      warnings.push(msg);
    }
  }

  if (verifyCount.outdated > 0) {
    const msg = `${verifyCount.outdated} items marked "outdated".`;
    if (STRICT_PROD) {
      errors.push(`STRICT_PROD_MENU=1: ${msg}`);
    } else {
      warnings.push(msg);
    }
  }

  console.log(
    `[validate-menu] Categories: ${dataset.categories.length} | Items: ${dataset.items.length} | Featured: ${
      dataset.items.filter((i) => i.isFeatured).length
    } | Verify-before-launch: ${verifyCount.total}`
  );

  if (warnings.length > 0) {
    console.warn("[validate-menu] WARNINGS:");
    for (const warning of warnings) {
      console.warn(`  ! ${warning}`);
    }
  }

  if (errors.length > 0) {
    console.error("[validate-menu] FAILURES:");
    for (const error of errors) {
      console.error(`  x ${error}`);
    }
    process.exit(1);
  }

  console.log("[validate-menu] OK — menu dataset is valid.");
}

main();
