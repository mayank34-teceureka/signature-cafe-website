"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { CableLink } from "@/components/ui/CableLink";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";
import menuSeed from "@/content/menu.seed.json";

type Dietary = "vegetarian" | "non-vegetarian" | "egg" | "unknown";

interface SeedItem {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  dietaryType: string;
}

const ALL_ITEMS = (menuSeed.items as SeedItem[]) ?? [];

const TABS = [
  { id: "momos-dumplings", label: "Momos", subtitle: "Steamed, pan-seared kothey & dimsums" },
  { id: "pizza-pasta", label: "Pizza & Pasta", subtitle: "12-inch crusts & slow sauces" },
  { id: "sushi", label: "Sushi", subtitle: "Hand-rolled maki & sharing boats" },
  { id: "desserts", label: "Sweet", subtitle: "Warm stacks & chilled classics" },
  { id: "drinks", label: "Coffee & Tea", subtitle: "Butter tea, espresso & tall shakes" },
] as const;

function DietaryMark({ type }: { type: Dietary }) {
  if (type === "vegetarian") {
    return (
      <span
        title="Vegetarian"
        className="inline-flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#2F6A45]"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-3.5 w-3.5 items-center justify-center border border-[#2F6A45]"
        >
          <span
            className="h-1.5 w-1.5 bg-[#2F6A45]"
            style={{ borderRadius: "9999px" }}
          />
        </span>
        <span className="sr-only sm:not-sr-only">Veg</span>
      </span>
    );
  }
  if (type === "non-vegetarian") {
    return (
      <span
        title="Non-vegetarian"
        className="inline-flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#8E3228]"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-3.5 w-3.5 items-center justify-center border border-[#8E3228]"
        >
          <span className="h-0 w-0 border-x-[4px] border-b-[6px] border-x-transparent border-b-[#8E3228]" />
        </span>
        <span className="sr-only sm:not-sr-only">Non-Veg</span>
      </span>
    );
  }
  return null;
}

/**
 * Tasting Menu Preview Board:
 * - Authentic fine-dining printed menu aesthetic on flat Warm Cream (`#F3EDE2`).
 * - Pulls exact verified seed dish names & descriptions from `content/menu.seed.json`.
 * - Omits unconfirmed prices on the homepage; links straight to `/menu` for full details.
 * - Thumb-friendly horizontal tab strip on phones with animated underline.
 */
export function TastingMenuPreview() {
  const { motionEnabled } = useMotion();
  const { openReserve } = useReserve();
  const sectionRef = useRef<HTMLElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);
  const [entered, setEntered] = useState(false);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("momos-dumplings");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useScrollFrame((vh) => {
    const el = sectionRef.current;
    const rule = ruleRef.current;
    if (!el || !rule || !motionEnabled) return;
    const rect = el.getBoundingClientRect();
    const p = clamp01((vh * 0.85 - rect.top) / (rect.height * 0.5));
    rule.style.transform = `scaleX(${p.toFixed(4)})`;
  }, motionEnabled);

  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];
  const visibleItems = ALL_ITEMS.filter((it) => it.categoryId === activeTab).slice(0, 6);

  return (
    <section
      ref={sectionRef}
      id="tasting-menu"
      aria-labelledby="tasting-menu-heading"
      className="w-full bg-[#F3EDE2] px-4 py-20 text-[#14202E] md:px-6 md:py-28"
    >
      <div className="mx-auto max-w-[1180px]">
        {/* Header */}
        <div
          className="relative flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end"
          style={{
            opacity: entered || !motionEnabled ? 1 : 0,
            transform: motionEnabled
              ? entered
                ? "translate3d(0,0,0)"
                : "translate3d(0,18px,0)"
              : "none",
            transition:
              "opacity 650ms cubic-bezier(0.16,1,0.3,1), transform 650ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[#14202E]/14">
            <div
              ref={ruleRef}
              className="h-full origin-left bg-[#E8A54B] will-change-transform"
              style={{ transform: motionEnabled ? "scaleX(0)" : "scaleX(1)" }}
            />
          </div>
          <div className="max-w-[540px]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#5B7482]">
              From the Kitchen
            </p>
            <h2
              id="tasting-menu-heading"
              className="mt-3 font-display text-[clamp(2.3rem,4.6vw,3.9rem)] font-light leading-[1.02] tracking-[-0.02em]"
            >
              A table built for{" "}
              <em className="italic text-[#B57419]">sharing.</em>
            </h2>
          </div>

          <p className="max-w-[34ch] text-[14px] leading-[1.6] text-[#14202E]/72">
            {currentTab.subtitle}. Browse current dishes and pricing inside the full QR menu.
          </p>
        </div>

        {/* Category tabs — scrollable without scrollbar on phones */}
        <div
          role="tablist"
          aria-label="Preview kitchen sections"
          className="no-scrollbar flex gap-6 overflow-x-auto border-b border-[#14202E]/12 md:gap-10"
        >
          {TABS.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative min-h-[48px] shrink-0 cursor-pointer whitespace-nowrap text-[12px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "font-medium text-[#14202E]"
                    : "text-[#14202E]/52 hover:text-[#14202E]"
                }`}
              >
                {tab.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-[#E8A54B] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ transform: active ? "scaleX(1)" : "scaleX(0)" }}
                />
              </button>
            );
          })}
        </div>

        {/* Clean printed menu rows (zero boxes, zero drop shadows) */}
        <div
          key={activeTab}
          className="grid grid-cols-1 gap-x-14 divide-y divide-[#14202E]/12 md:grid-cols-2 md:divide-y-0"
        >
          {visibleItems.map((item, idx) => (
            <article
              key={item.id}
              className="flex flex-col justify-between gap-2 py-6 md:border-b md:border-[#14202E]/12 md:py-7"
              style={{
                opacity: 1,
                transform: "translate3d(0,0,0)",
                transition: motionEnabled
                  ? `opacity 450ms ease ${idx * 45}ms, transform 450ms ease ${idx * 45}ms`
                  : "none",
              }}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-[26px] font-light leading-[1.12] text-[#14202E] md:text-[28px]">
                  {item.name}
                </h3>
                <DietaryMark
                  type={
                    item.dietaryType === "vegetarian" ||
                    item.dietaryType === "non-vegetarian" ||
                    item.dietaryType === "egg"
                      ? item.dietaryType
                      : "unknown"
                  }
                />
              </div>
              <p className="max-w-[46ch] text-[14px] leading-[1.6] text-[#14202E]/72">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        {/* Bottom action row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-6 border-t border-[#14202E]/14 pt-8 sm:flex-row sm:items-center">
          <p className="text-[12px] uppercase tracking-[0.16em] text-[#5B7482]">
            Full menu, allergens &amp; table list available on mobile
          </p>
          <div className="flex flex-wrap items-center gap-8">
            <CableLink href="/menu" tone="dark">
              View Full Menu
            </CableLink>
            <CableLink tone="dark" onClick={() => openReserve("tasting_menu")}>
              Reserve a Table
            </CableLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TastingMenuPreview;
