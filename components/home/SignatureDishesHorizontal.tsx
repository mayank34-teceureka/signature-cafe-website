"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

interface DishEntry {
  id: string;
  tag: string;
  name: string;
  note: string;
  pairing: string;
  image: string;
  alt: string;
}

const DISHES: readonly DishEntry[] = [
  {
    id: "kothey-momos",
    tag: "Pan-Seared Classic",
    name: "Kothey Momos",
    note: "Crisp pan-seared bottoms, delicate pleats, fiery sesame chili chutney.",
    pairing: "Pairs with Himalayan Butter Tea",
    image: "/images/plate-kothey-momos.png",
    alt: "Overhead view of pan-seared Tibetan kothey momos with red chili chutney on a stoneware plate",
  },
  {
    id: "lamb-smash-burger",
    tag: "Off the Griddle",
    name: "Lamb Smash Burger",
    note: "Lacy smashed edges, melted cheddar, toasted brioche and golden fries.",
    pairing: "Pairs with Classic Cold Coffee",
    image: "/images/plate-lamb-smash-burger.png",
    alt: "Overhead view of a crispy-edged lamb smash burger with fries on a matte ceramic plate",
  },
  {
    id: "vodka-stracciatella-pasta",
    tag: "Creamy Finish",
    name: "Vodka Stracciatella Pasta",
    note: "Velvety pink tomato rigatoni crowned with torn fresh stracciatella.",
    pairing: "Pairs with Garlic Herb Bruschetta",
    image: "/images/plate-vodka-pasta.png",
    alt: "Overhead view of rigatoni in pink vodka tomato-cream sauce with stracciatella and basil",
  },
  {
    id: "nutella-pancakes",
    tag: "Sweet Stack",
    name: "Nutella Pancakes",
    note: "Warm fluffy stack finished with glossy hazelnut chocolate and crunch.",
    pairing: "Pairs with House Espresso",
    image: "/images/plate-nutella-pancakes.png",
    alt: "Overhead view of fluffy pancakes drizzled with Nutella, bananas, and crushed hazelnuts",
  },
  {
    id: "cheese-fondue",
    tag: "Shareable Pot",
    name: "Cheese Fondue",
    note: "Bubbling golden pot for sharing with sourdough cubes and roasted greens.",
    pairing: "Pairs with Green Apple Mojito",
    image: "/images/plate-cheese-fondue.png",
    alt: "Overhead view of bubbling golden cheese fondue with sourdough, broccoli, and cherry tomatoes",
  },
  {
    id: "pb-brownie-shake",
    tag: "Poured Tall",
    name: "Peanut Butter Brownie Shake",
    note: "Thick, cold and poured tall with dark chocolate rim and brownie crumb.",
    pairing: "Pairs with Peri Peri Fries",
    image: "/images/plate-pb-brownie-shake.png",
    alt: "Overhead view of a chocolate peanut butter brownie shake topped with brownie crumbles",
  },
  {
    id: "veg-sushi-boat",
    tag: "Hand-Rolled",
    name: "Veg Sushi Boat",
    note: "Avocado cucumber uramaki, crispy tempura crunch maki, ginger & wasabi.",
    pairing: "Pairs with Brown Sugar Bubble Tea",
    image: "/images/plate-veg-sushi-boat.png",
    alt: "Overhead view of vegetarian avocado cucumber and tempura crunch sushi rolls with ginger and wasabi",
  },
  {
    id: "peri-peri-fries",
    tag: "Table Snack",
    name: "Peri Peri Fries",
    note: "Crisp skin-on fries dusted in house peri peri spice with herb garlic dip.",
    pairing: "Pairs with Classic Cold Coffee",
    image: "/images/plate-peri-peri-fries.png",
    alt: "Overhead view of golden peri peri fries beside herb garlic dip on a ceramic plate",
  },
  {
    id: "tibetan-breakfast",
    tag: "From 8:00 AM",
    name: "Tibetan Breakfast",
    note: "Warm blistered flatbread, scrambled eggs, roasted tomatoes & chili chutney.",
    pairing: "Pairs with Himalayan Butter Tea",
    image: "/images/plate-tibetan-breakfast.png",
    alt: "Overhead view of a Himalayan morning breakfast plate with flatbread, eggs, tomatoes, and chutney",
  },
  {
    id: "tiramisu",
    tag: "Sweet Finish",
    name: "Classic Tiramisu",
    note: "Espresso-soaked ladyfingers layered with mascarpone and dark cocoa.",
    pairing: "Pairs with Red Velvet Hot Chocolate",
    image: "/images/plate-tiramisu.png",
    alt: "Overhead view of classic tiramisu dusted with cocoa and coffee beans on a ceramic plate",
  },
];

/**
 * Side-Scrolling Floating Overhead Plates Gallery — FULL DESKTOP & PHONE PARITY:
 * - Desktop: pinned scroll-driven glide + turntable rotation + warm glow + progress bar.
 * - Phone: horizontal snap-swipe carousel with live turntable plate rotation,
 *   centered amber rim glow, bottom `scaleX` progress hairline, pairing note, and dots!
 */
export function SignatureDishesHorizontal() {
  const scrollWrapRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const plateRefs = useRef<(HTMLDivElement | null)[]>([]);

  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const mobilePlateRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileBarRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRaf = useRef(0);
  const lastDesktopIdxRef = useRef(0);
  const lastMobileIdxRef = useRef(0);

  const { motionEnabled } = useMotion();
  const [desktopIdx, setDesktopIdx] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(0);

  useScrollFrame((vh, isMobile) => {
    if (isMobile) return;
    const el = scrollWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const total = el.offsetHeight - vh;
    if (total <= 0) return;

    const p = clamp01(-rect.top / total);
    if (trackRef.current && motionEnabled) {
      trackRef.current.style.transform = `translate3d(-${(p * 74).toFixed(2)}%, 0, 0)`;
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    if (motionEnabled) {
      const len = DISHES.length;
      for (let i = 0; i < len; i++) {
        const node = plateRefs.current[i];
        if (!node) continue;
        const dir = i % 2 === 0 ? 1 : -1;
        const deg = (p * 42 - 16) * dir;
        node.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      }
    }
    const nextIdx = Math.min(DISHES.length - 1, Math.round(p * (DISHES.length - 1)));
    if (nextIdx !== lastDesktopIdxRef.current) {
      lastDesktopIdxRef.current = nextIdx;
      setDesktopIdx(nextIdx);
    }
  });

  // Live 60fps direct-DOM turntable rotation & progress bar as phone user swipes horizontally
  const handleMobileScroll = () => {
    if (mobileScrollRaf.current) return;
    mobileScrollRaf.current = requestAnimationFrame(() => {
      mobileScrollRaf.current = 0;
      const el = mobileTrackRef.current;
      if (!el) return;
      const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
      const p = clamp01(el.scrollLeft / maxScroll);

      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const center = el.scrollLeft + el.clientWidth / 2;
      let nearestIdx = 0;
      let nearestDist = Infinity;

      const children = el.children;
      for (let i = 0; i < children.length; i++) {
        const card = children[i] as HTMLElement;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const offset = (cardCenter - center) / Math.max(1, el.clientWidth);
        const absDist = Math.abs(offset);
        if (absDist < nearestDist) {
          nearestDist = absDist;
          nearestIdx = i;
        }
        const plateNode = mobilePlateRefs.current[i];
        if (plateNode && motionEnabled) {
          const deg = Math.max(-28, Math.min(28, offset * 38));
          const sc = Math.max(0.84, Math.min(1.04, 1.04 - absDist * 0.24));
          plateNode.style.transform = `rotate(${deg.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        }
      }

      if (nearestIdx !== lastMobileIdxRef.current) {
        lastMobileIdxRef.current = nearestIdx;
        setMobileIdx(nearestIdx);
      }
    });
  };

  const jumpToMobile = (idx: number) => {
    const el = mobileTrackRef.current;
    if (!el) return;
    const card = el.children[idx] as HTMLElement | undefined;
    if (!card) return;
    const left = card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2;
    el.scrollTo({ left, behavior: motionEnabled ? "smooth" : "auto" });
    lastMobileIdxRef.current = idx;
    setMobileIdx(idx);
  };

  const activeDish = DISHES[desktopIdx];
  const mobileDish = DISHES[mobileIdx];

  return (
    <section
      id="signature-dishes"
      aria-labelledby="signature-dishes-heading"
      className="relative w-full overflow-x-clip bg-[#061222] text-[#F3EDE2]"
    >
      {/* Warm ambient pool behind floating plates */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[56vh] w-[82vw] -translate-x-1/2 -translate-y-1/2 md:h-[60vh] md:w-[70vw]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(232,165,75,0.11) 0%, rgba(6,18,34,0) 68%)",
        }}
      />

      {/* Desktop: Scroll-driven horizontal track */}
      <div ref={scrollWrapRef} className="relative hidden md:block md:h-[360vh]">
        <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden py-10">
          <div className="relative z-10 flex items-end justify-between gap-6 px-6 pt-8">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#7E97A6]">
                Signature Plates · {String(desktopIdx + 1).padStart(2, "0")} / {DISHES.length} ·{" "}
                <span className="text-[#E8A54B]">{activeDish.tag}</span>
              </p>
              <h2
                id="signature-dishes-heading"
                key={activeDish.id}
                className="mt-2 font-display text-[clamp(2.8rem,5.2vw,4.8rem)] font-light leading-[0.98] tracking-[-0.02em] text-[#F3EDE2]"
              >
                {activeDish.name}
              </h2>
              <p className="mt-2 max-w-[54ch] text-[14px] text-[#F3EDE2]/76">
                {activeDish.note}{" "}
                <span className="text-[#E8A54B]/90">· {activeDish.pairing}</span>
              </p>
            </div>
            <CableLink href="/menu" tone="amber">
              Full Menu
            </CableLink>
          </div>

          <div
            data-cursor="SLIDE"
            className="relative z-10 flex w-full items-center overflow-hidden py-4"
          >
            <div
              ref={trackRef}
              className="flex items-center gap-12 px-[14vw] will-change-transform lg:gap-16 lg:px-[18vw]"
            >
              {DISHES.map((dish, idx) => {
                const isActive = idx === desktopIdx;
                return (
                  <Link
                    key={dish.id}
                    href="/menu"
                    data-cursor="TASTE"
                    className={`group relative flex aspect-square w-[36vw] min-w-[270px] max-w-[440px] shrink-0 items-center justify-center transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:w-[29vw] lg:min-w-[330px] ${
                      isActive
                        ? "scale-[1.06] opacity-100"
                        : "scale-[0.84] opacity-48 hover:scale-[0.92] hover:opacity-85"
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-[8%] transition-opacity duration-500 ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                      style={{
                        borderRadius: "9999px",
                        background:
                          "radial-gradient(circle, rgba(232,165,75,0.18) 0%, rgba(232,165,75,0) 68%)",
                      }}
                    />

                    <div
                      ref={(el) => {
                        plateRefs.current[idx] = el;
                      }}
                      className="relative h-full w-full will-change-transform"
                    >
                      <Image
                        src={dish.image}
                        alt={dish.alt}
                        fill
                        loading="lazy"
                        sizes="(max-width: 1024px) 36vw, 30vw"
                        className="object-contain object-center drop-shadow-[0_28px_36px_rgba(0,0,0,0.72)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 px-6">
            <div className="h-px w-full bg-[#F3EDE2]/14">
              <div
                ref={progressBarRef}
                className="h-full origin-left bg-[#E8A54B] will-change-transform"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: FULL PARITY snap-swipe carousel with live plate rotation, amber glow & progress bar */}
      <div className="relative z-10 px-4 py-16 md:hidden">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#7E97A6]">
              Signature Plates · {String(mobileIdx + 1).padStart(2, "0")} / {DISHES.length} ·{" "}
              <span className="text-[#E8A54B]">{mobileDish.tag}</span>
            </p>
            <h2
              key={mobileDish.id}
              className="mt-1.5 font-display text-[32px] font-light leading-[1.04] text-[#F3EDE2]"
            >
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
          className="no-scrollbar flex snap-x snap-mandatory items-center gap-4 overflow-x-auto px-[10vw] py-6"
        >
          {DISHES.map((dish, idx) => {
            const isActive = idx === mobileIdx;
            return (
              <article
                key={dish.id}
                className={`relative aspect-square w-[76vw] max-w-[310px] shrink-0 snap-center transition-opacity duration-400 ${
                  isActive ? "opacity-100" : "opacity-52"
                }`}
              >
                {/* Warm amber halo behind active plate */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-[6%] transition-opacity duration-500 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    borderRadius: "9999px",
                    background:
                      "radial-gradient(circle, rgba(232,165,75,0.22) 0%, rgba(232,165,75,0) 68%)",
                  }}
                />
                <div
                  ref={(el) => {
                    mobilePlateRefs.current[idx] = el;
                  }}
                  className="relative h-full w-full will-change-transform"
                >
                  <Image
                    src={dish.image}
                    alt={dish.alt}
                    fill
                    loading="eager"
                    sizes="76vw"
                    className="object-contain object-center drop-shadow-[0_22px_30px_rgba(0,0,0,0.72)]"
                  />
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-1 text-[14px] leading-[1.55] text-[#F3EDE2]/80">
          {mobileDish.note}
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#E8A54B]/90">
          {mobileDish.pairing}
        </p>

        {/* Continuous bottom hairline progress bar matching desktop */}
        <div className="mt-5 h-px w-full bg-[#F3EDE2]/14">
          <div
            ref={mobileBarRef}
            className="h-full origin-left bg-[#E8A54B] will-change-transform"
            style={{ transform: "scaleX(0)" }}
          />
        </div>

        {/* Tappable hairline dots */}
        <div className="mt-3 flex items-center gap-1.5" aria-label="Dish position">
          {DISHES.map((dish, idx) => (
            <button
              key={dish.id}
              type="button"
              onClick={() => jumpToMobile(idx)}
              aria-label={`View ${dish.name}`}
              className="flex min-h-[44px] cursor-pointer items-center py-2"
            >
              <span
                className={`block h-[2px] transition-all duration-300 ${
                  idx === mobileIdx ? "w-6 bg-[#E8A54B]" : "w-2 bg-[#F3EDE2]/25"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SignatureDishesHorizontal;
