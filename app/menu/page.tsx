import type { Metadata } from "next";
import MenuClient from "@/components/menu/MenuClient";
import {
  parseTableNumber,
  type MenuDietaryFilter,
} from "@/lib/menu/filters";
import { getMenuCategories, getMenuItems } from "@/lib/menu/queries";

export const metadata: Metadata = {
  title: "Digital Menu | Signature Cafe Delhi",
  description:
    "Browse the full Signature Cafe Delhi menu — soups, salads, wood-fired-style pizzas, pastas, smash burgers, Himalayan momos, sushi, desserts, and coffee in Majnu Ka Tilla.",
};

interface MenuPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(val: string | string[] | undefined): string {
  return Array.isArray(val) ? (val[0] ?? "") : (val ?? "");
}

function parseDietaryParam(raw: string): MenuDietaryFilter {
  if (raw === "veg" || raw === "non-veg") return raw;
  return "all";
}

export default async function MenuPage({ searchParams }: MenuPageProps) {
  const resolved = await searchParams;
  const categories = getMenuCategories();
  const items = getMenuItems({ includeUnavailable: true });

  const tableNumber = parseTableNumber(resolved.table);
  const initialQuery = firstParam(resolved.q);
  const initialDietary = parseDietaryParam(firstParam(resolved.diet));
  const initialBestsellers = firstParam(resolved.bestsellers) === "1";
  const initialBreakfast = firstParam(resolved.breakfast) === "1";
  const focusCategory = firstParam(resolved.category) || null;

  return (
    <MenuClient
      categories={categories}
      items={items}
      tableNumber={tableNumber}
      initialQuery={initialQuery}
      initialDietary={initialDietary}
      initialBestsellers={initialBestsellers}
      initialBreakfast={initialBreakfast}
      initialFocusCategorySlug={focusCategory}
    />
  );
}
