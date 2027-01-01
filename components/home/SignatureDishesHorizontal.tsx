"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";

interface DishEntry {
  id: string;
  name: string;
  note: string;
  image?: string;
  alt: string;
}

const DISHES: readonly DishEntry[] = [
  {
    id: "kothey-momos",
    name: "Kothey Momos",
    note: "Crisp pan-seared bottoms, delicate pleats, fiery sesame chili chutney.",
    image: "/images/dish-kothey-momos.png",
    alt: "Pan-seared Tibetan kothey momos with golden crispy bottoms and red chili chutney on cream marble",
  },
  {
    id: "lamb-smash-burger",
    name: "Lamb Smash Burger",
    note: "Lacy smashed edges, melted cheddar, toasted brioche and golden fries.",
    image: "/images/dish-lamb-smash-burger.png",
    alt: "Crispy-edged lamb smash burger with melted cheddar on a toasted brioche bun beside golden fries",
  },
  {
    id: "vodka-stracciatella-pasta",
    name: "Vodka Stracciatella Pasta",
    note: "Velvety pink tomato rigatoni crowned with torn fresh stracciatella.",
    image: "/images/dish-vodka-pasta.png",
    alt: "Rigatoni pasta in creamy pink vodka tomato sauce topped with fresh white stracciatella cheese and basil",
  },
  {
    id: "nutella-pancakes",
    name: "Nutella Pancakes",
    note: "Warm fluffy stack finished with glossy hazelnut chocolate and crunch.",
    image: "/images/dish-nutella-pancakes.png",
    alt: "Stack of fluffy pancakes drizzled with Nutella and topped with roasted crushed hazelnuts",
  },
  {
    id: "cheese-fondue",
    name: "Cheese Fondue",
    note: "Bubbling golden pot for sharing with sourdough cubes and roasted greens.",
    image: "/images/dish-cheese-fondue.png",
    alt: "Bubbling golden cheese fondue in a matte black pot with crusty sourdough cubes on marble",
  },
  {
    id: "pb-brownie-shake",
    name: "Peanut Butter Brownie Shake",
    note: "Thick, cold and poured tall with dark chocolate rim and brownie crumb.",
    image: "/images/dish-pb-brownie-shake.png",
    alt: "Tall fluted glass of peanut butter chocolate brownie thick shake topped with brownie crumbles",
  },
  {
    id: "veg-sushi-boat",
    name: "Veg Sushi Boat",
    note: "Photo coming soon — ask the cafe team for today's roll selection.",
    alt: "Placeholder card for Veg Sushi Boat awaiting original cafe photography",
  },
  {
    id: "peri-peri-fries",
    name: "Peri Peri Fries",
    note: "Photo coming soon — crisp tossed fries served warm for the table.",
    alt: "Placeholder card for Peri Peri Fries awaiting original cafe photography",
  },
  {
    id: "tibetan-breakfast",
    name: "Tibetan Breakfast",
    note: "Photo coming soon — served daily from 8:00 AM with butter tea.",
    alt: "Placeholder card for Tibetan Breakfast awaiting original cafe photography",
  },
  {
    id: "tiramisu",
    name: "Tiramisu",
    note: "Photo coming soon — espresso-soaked classic dusted in dark cocoa.",
    alt: "Placeholder card for Tiramisu awaiting original cafe photography",
  },
];

/**
 * Signature Dishes (redesign spec):
 * - Horizontal scroll on desktop (scroll-driven track with smooth translate3d)
 * - Natural horizontal swipe on mobile
 * - Large serif dish name updating dynamically with each photo
 * - `View` cursor label on desktop gallery images (`data-cursor="VIEW"`)
 */
export function SignatureDishesHorizontal() {
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useMotion();
  const [desktopIdx, setDesktopIdx] = useState(0);
  const [desktopProgress, setDesktopProgress] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = scrollWrapRef.current;
        if (!el || window.innerWidth < 768) return;
        const rect = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        if (total <= 0) return;
        const p = Math.max(0, Math.min(1, -rect.top / total));
        setDesktopProgress(p);
        setDesktopIdx(Math.min(DISHES.length - 1, Math.round(p * (DISHES.length - 1))));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleMobileScroll = () => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const cardW = el.clientWidth * 0.8 + 16;
    const idx = Math.max(0, Math.min(DISHES.length - 1, Math.round(el.scrollLeft / cardW)));
    setMobileIdx(idx);
  };

  const activeDish = DISHES[desktopIdx];
  const mobileDish = DISHES[mobileIdx];

  return (
    <section
      id="signature-dishes"
      aria-labelledby="signature-dishes-heading"
      className="w-full bg-[#061222] text-[#F3EDE2]"
    >
      {/* Desktop: Scroll-driven horizontal track with giant dynamic dish name */}
      <div ref={scrollWrapRef} className="relative hidden md:block md:h-[360vh]">
        <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden py-10">
          {/* Header + dynamic giant dish name */}
          <div className="flex items-end justify-between px-6 pt-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#7E97A6]">
                Signature Dishes · {String(desktopIdx + 1).padStart(2, "0")} / {DISHES.length}
              </p>
              <h2
                id="signature-dishes-heading"
                key={activeDish.id}
                className="mt-2 font-display text-[clamp(2.8rem,5.2vw,4.8rem)] font-light leading-[0.98] tracking-[-0.02em] text-[#F3EDE2]"
              >
                {activeDish.name}
              </h2>
              <p className="mt-2 max-w-[46ch] text-[14px] text-[#F3EDE2]/70">
                {activeDish.note}
              </p>
            </div>
            <CableLink href="/menu" tone="amber">
              Full Menu
            </CableLink>
          </div>

          {/* Horizontal strip sliding smoothly on scroll */}
          <div className="relative flex w-full items-center overflow-hidden py-6">
            <div
              className="flex items-stretch gap-6 px-[8vw] will-change-transform lg:gap-8 lg:px-[10vw]"
              style={{
                transform: motionEnabled
                  ? `translate3d(-${(desktopProgress * 72).toFixed(2)}%, 0, 0)`
                  : "none",
              }}
            >
              {DISHES.map((dish, idx) => (
                <div
                  key={dish.id}
                  data-cursor="VIEW"
                  className={`relative h-[46vh] w-[38vw] min-w-[260px] max-w-[460px] shrink-0 overflow-hidden bg-[#0D1E34] transition-all duration-500 lg:h-[50vh] lg:w-[30vw] lg:min-w-[340px] ${
                    idx === desktopIdx
                      ? "opacity-100 scale-100"
                      : "opacity-50 scale-[0.95]"
                  }`}
                >
                  {dish.image ? (
                    <Image
                      src={dish.image}
                      alt={dish.alt}
                      fill
                      loading="lazy"
                      sizes="32vw"
                      className="object-cover object-center transition-transform duration-700 hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center border border-[#F3EDE2]/14 px-8 text-center">
                      <span className="text-[10px] uppercase tracking-[0.22em] text-[#E8A54B]">
                        Photo pending
                      </span>
                      <span className="mt-3 font-display text-[32px] font-light text-[#F3EDE2]">
                        {dish.name}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom hairline progress */}
          <div className="px-6">
            <div className="h-px w-full bg-[#F3EDE2]/14">
              <div
                className="h-full origin-left bg-[#E8A54B]"
                style={{ transform: `scaleX(${desktopProgress.toFixed(4)})` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: effortless swipe strip with dynamic dish title */}
      <div className="px-4 py-16 md:hidden">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#7E97A6]">
              Signature Dishes · {String(mobileIdx + 1).padStart(2, "0")} / {DISHES.length}
            </p>
            <h2 className="mt-1.5 font-display text-[34px] font-light leading-[1.04] text-[#F3EDE2]">
              {mobileDish.name}
            </h2>
          </div>
          <CableLink href="/menu" tone="amber">
            Menu
          </CableLink>
        </div>

        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
        >
          {DISHES.map((dish) => (
            <article
              key={dish.id}
              className="relative aspect-[4/5] w-[80vw] shrink-0 snap-start overflow-hidden bg-[#0D1E34]"
            >
              {dish.image ? (
                <Image
                  src={dish.image}
                  alt={dish.alt}
                  fill
                  loading="lazy"
                  sizes="80vw"
                  className="object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center border border-[#F3EDE2]/14 px-6 text-center">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#E8A54B]">
                    Photo pending
                  </span>
                  <span className="mt-2 font-display text-[28px] font-light text-[#F3EDE2]">
                    {dish.name}
                  </span>
                </div>
              )}
            </article>
          ))}
        </div>

        <p className="mt-2 text-[14px] leading-[1.55] text-[#F3EDE2]/72">
          {mobileDish.note}
        </p>
      </div>
    </section>
  );
}

export default SignatureDishesHorizontal;
