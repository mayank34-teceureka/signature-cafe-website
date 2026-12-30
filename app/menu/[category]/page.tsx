import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MenuClient from "@/components/menu/MenuClient";
import {
  parseTableNumber,
  type MenuDietaryFilter,
} from "@/lib/menu/filters";
import {
  getCategoryBySlug,
  getMenuCategories,
  getMenuItems,
} from "@/lib/menu/queries";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(val: string | string[] | undefined): string {
  return Array.isArray(val) ? (val[0] ?? "") : (val ?? "");
}

function parseDietaryParam(raw: string): MenuDietaryFilter {
  if (raw === "veg" || raw === "non-veg") return raw;
  return "all";
}

export function generateStaticParams(): Array<{ category: string }> {
  return getMenuCategories().map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return {
      title: "Category Not Found | Signature Cafe Delhi",
    };
  }

  return {
    title: `${category.name} Menu | Signature Cafe Delhi`,
    description:
      category.description ??
      `Explore ${category.name} at Signature Cafe Delhi, Majnu Ka Tilla.`,
  };
}

export default async function MenuCategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { category: slug } = await params;
  const resolved = await searchParams;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const categories = getMenuCategories();
  const items = getMenuItems({ includeUnavailable: true });

  return (
    <MenuClient
      categories={categories}
      items={items}
      tableNumber={parseTableNumber(resolved.table)}
      initialQuery={firstParam(resolved.q)}
      initialDietary={parseDietaryParam(firstParam(resolved.diet))}
      initialBestsellers={firstParam(resolved.bestsellers) === "1"}
      initialBreakfast={firstParam(resolved.breakfast) === "1"}
      scopedCategorySlug={category.slug}
    />
  );
}
