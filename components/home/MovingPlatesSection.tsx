"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotion } from "@/components/motion/MotionProvider";

interface SignaturePlateDish {
  id: string;
  name: string;
  image?: string;
  objectPosition?: string;
  subtitle?: string;
}

const DISHES: readonly SignaturePlateDish[] = [
  {
    id: "kothey-momos",
    name: "Kothey Momos",
    image: "/images/dish-kothey-momos.png",
    objectPosition: "50% 62%",
  },
  {
    id: "lamb-smash-burger",
    name: "Lamb Smash Burger",
    image: "/images/dish-lamb-smash-burger.png",
    objectPosition: "46% 58%",
  },
  {
    id: "vodka-stracciatella-pasta",
    name: "Vodka Stracciatella Pasta",
    image: "/images/dish-vodka-pasta.png",
    objectPosition: "52% 58%",
  },
  {
    id: "nutella-pancakes",
    name: "Nutella Pancakes",
    image: "/images/dish-nutella-pancakes.png",
    objectPosition: "50% 54%",
  },
  {
    id: "cheese-fondue",
    name: "Cheese Fondue",
    image: "/images/dish-cheese-fondue.png",
    objectPosition: "50% 52%",
  },
  {
    id: "pb-brownie-shake",
    name: "Peanut Butter Brownie Shake",
    image: "/images/dish-pb-brownie-shake.png",
    objectPosition: "50% 50%",
  },
  {
    id: "veg-sushi-boat",
    name: "Veg Sushi Boat",
    subtitle: "SIGNATURE",
  },
  {
    id: "peri-peri-fries",
    name: "Peri Peri Fries",
    subtitle: "SIGNATURE",
  },
  {
    id: "tibetan-breakfast",
    name: "Tibetan Breakfast",
    subtitle: "SIGNATURE",
  },
  {
    id: "tiramisu",
    name: "Tiramisu",
    subtitle: "SIGNATURE",
  },
];

const DISH_COUNT = DISHES.length;
const TRIPLED_DISHES = [...DISHES, ...DISHES, ...DISHES];
const START_INDEX = DISH_COUNT; // Middle block start (index 10)
const STEP_INTERVAL_MS = 2500;
const STEP_DURATION_MS = 800;
const STEP_EASING = "cubic-bezier(0.65, 0, 0.35, 1)";

interface StarPoint {
  left: string;
  top: string;
  size: number;
  color: string;
  opacity: number;
  twinkle?: {
    duration: string;
    delay: string;
  };
}

// 44 deterministic positions so SSR and client hydration match identically
const STARS: readonly StarPoint[] = [
  { left: "4%", top: "9%", size: 1, color: "#F4EBD9", opacity: 0.42 },
  { left: "9%", top: "24%", size: 2, color: "#C9A24B", opacity: 0.52, twinkle: { duration: "7.2s", delay: "0.4s" } },
  { left: "13%", top: "68%", size: 1, color: "#F4EBD9", opacity: 0.3 },
  { left: "17%", top: "14%", size: 1, color: "#C9A24B", opacity: 0.45 },
  { left: "21%", top: "82%", size: 1.5, color: "#F4EBD9", opacity: 0.38, twinkle: { duration: "6.4s", delay: "1.9s" } },
  { left: "24%", top: "31%", size: 1, color: "#F4EBD9", opacity: 0.28 },
  { left: "28%", top: "7%", size: 1.5, color: "#C9A24B", opacity: 0.56, twinkle: { duration: "8.1s", delay: "0.9s" } },
  { left: "32%", top: "91%", size: 1, color: "#F4EBD9", opacity: 0.36 },
  { left: "35%", top: "20%", size: 1, color: "#F4EBD9", opacity: 0.34 },
  { left: "39%", top: "76%", size: 2, color: "#C9A24B", opacity: 0.44, twinkle: { duration: "7.8s", delay: "2.3s" } },
  { left: "43%", top: "12%", size: 1, color: "#F4EBD9", opacity: 0.4 },
  { left: "46%", top: "88%", size: 1, color: "#C9A24B", opacity: 0.38 },
  { left: "51%", top: "5%", size: 1.5, color: "#F4EBD9", opacity: 0.48, twinkle: { duration: "6.8s", delay: "1.2s" } },
  { left: "54%", top: "94%", size: 1, color: "#F4EBD9", opacity: 0.28 },
  { left: "58%", top: "16%", size: 1.5, color: "#C9A24B", opacity: 0.5 },
  { left: "62%", top: "84%", size: 1, color: "#F4EBD9", opacity: 0.34, twinkle: { duration: "8.6s", delay: "0.6s" } },
  { left: "66%", top: "10%", size: 2, color: "#F4EBD9", opacity: 0.42 },
  { left: "70%", top: "26%", size: 1, color: "#C9A24B", opacity: 0.46, twinkle: { duration: "7.0s", delay: "3.1s" } },
  { left: "74%", top: "79%", size: 1.5, color: "#F4EBD9", opacity: 0.36 },
  { left: "78%", top: "13%", size: 1, color: "#F4EBD9", opacity: 0.38 },
  { left: "82%", top: "90%", size: 2, color: "#C9A24B", opacity: 0.48, twinkle: { duration: "6.2s", delay: "2.0s" } },
  { left: "86%", top: "22%", size: 1, color: "#F4EBD9", opacity: 0.44 },
  { left: "90%", top: "72%", size: 1.5, color: "#C9A24B", opacity: 0.5, twinkle: { duration: "7.6s", delay: "1.5s" } },
  { left: "94%", top: "11%", size: 1, color: "#F4EBD9", opacity: 0.34 },
  { left: "96%", top: "85%", size: 1, color: "#F4EBD9", opacity: 0.4 },
  { left: "6%", top: "48%", size: 1.5, color: "#C9A24B", opacity: 0.38, twinkle: { duration: "8.4s", delay: "2.8s" } },
  { left: "11%", top: "55%", size: 1, color: "#F4EBD9", opacity: 0.24 },
  { left: "19%", top: "41%", size: 1, color: "#F4EBD9", opacity: 0.26 },
  { left: "26%", top: "63%", size: 1.5, color: "#C9A24B", opacity: 0.32 },
  { left: "33%", top: "36%", size: 1, color: "#F4EBD9", opacity: 0.22 },
  { left: "41%", top: "27%", size: 1.5, color: "#C9A24B", opacity: 0.36, twinkle: { duration: "7.4s", delay: "0.2s" } },
  { left: "48%", top: "74%", size: 1, color: "#F4EBD9", opacity: 0.24 },
  { left: "56%", top: "33%", size: 1, color: "#F4EBD9", opacity: 0.22 },
  { left: "64%", top: "69%", size: 1.5, color: "#C9A24B", opacity: 0.36, twinkle: { duration: "6.6s", delay: "3.4s" } },
  { left: "72%", top: "44%", size: 1, color: "#F4EBD9", opacity: 0.26 },
  { left: "80%", top: "59%", size: 1, color: "#F4EBD9", opacity: 0.28 },
  { left: "88%", top: "38%", size: 1.5, color: "#C9A24B", opacity: 0.42, twinkle: { duration: "8.2s", delay: "1.1s" } },
  { left: "93%", top: "51%", size: 1, color: "#F4EBD9", opacity: 0.3 },
  { left: "3%", top: "77%", size: 1, color: "#F4EBD9", opacity: 0.32 },
  { left: "15%", top: "93%", size: 1, color: "#C9A24B", opacity: 0.38 },
  { left: "37%", top: "5%", size: 1, color: "#F4EBD9", opacity: 0.34, twinkle: { duration: "7.9s", delay: "2.6s" } },
  { left: "61%", top: "23%", size: 1, color: "#F4EBD9", opacity: 0.32 },
  { left: "77%", top: "93%", size: 1, color: "#C9A24B", opacity: 0.38 },
  { left: "97%", top: "30%", size: 1.5, color: "#F4EBD9", opacity: 0.4, twinkle: { duration: "6.9s", delay: "0.7s" } },
];

export function MovingPlatesSection() {
  const { motionEnabled } = useMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [activeIndex, setActiveIndex] = useState(START_INDEX);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [scrollShift, setScrollShift] = useState(0);

  const clearResetTimer = useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  // Track viewport visibility so carousel pauses off-screen
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsInView(entry ? entry.isIntersecting : false);
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Track tab visibility so carousel pauses when browser tab is hidden
  useEffect(() => {
    if (typeof document === "undefined") return;

    const syncVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };

    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  const isRunning = motionEnabled && isInView && isTabVisible;

  // Reset calmly to centred static state when reduced motion is active
  useEffect(() => {
    if (!motionEnabled) {
      clearResetTimer();
      setIsTransitioning(false);
      setActiveIndex(START_INDEX);
    }
  }, [motionEnabled, clearResetTimer]);

  // Normalize index back into the middle block silently if needed on pause
  useEffect(() => {
    if (!isRunning && activeIndex >= START_INDEX + DISH_COUNT) {
      clearResetTimer();
      setIsTransitioning(false);
      setActiveIndex((prev) => START_INDEX + ((prev - START_INDEX) % DISH_COUNT));
    }
  }, [isRunning, activeIndex, clearResetTimer]);

  // Auto-advancing leftward stepped carousel (2500ms interval, 800ms power3.inOut)
  useEffect(() => {
    if (!isRunning) return;

    const intervalId = window.setInterval(() => {
      setIsTransitioning(true);
      setActiveIndex((prev) => prev + 1);
    }, STEP_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning]);

  // Fallback silent loop wrap after a step finishes
  useEffect(() => {
    if (!isTransitioning || activeIndex < START_INDEX + DISH_COUNT) {
      return;
    }

    clearResetTimer();
    resetTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
      setActiveIndex((prev) =>
        prev >= START_INDEX + DISH_COUNT
          ? START_INDEX + ((prev - START_INDEX) % DISH_COUNT)
          : prev
      );
      resetTimerRef.current = null;
    }, STEP_DURATION_MS + 60);

    return clearResetTimer;
  }, [activeIndex, isTransitioning, clearResetTimer]);

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    if (activeIndex >= START_INDEX + DISH_COUNT) {
      clearResetTimer();
      setIsTransitioning(false);
      setActiveIndex((prev) => START_INDEX + ((prev - START_INDEX) % DISH_COUNT));
    }
  };

  // Scroll-linked entrance & gentle glow drift (does NOT control plate step timing)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHeaderVisible(true);
        }
      },
      { threshold: 0.14 },
    );
    io.observe(el);

    if (!motionEnabled) {
      setScrollShift(0);
      return () => io.disconnect();
    }

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        setScrollShift(Math.max(-1, Math.min(1, norm)));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [motionEnabled]);

  const currentDish =
    DISHES[((activeIndex % DISH_COUNT) + DISH_COUNT) % DISH_COUNT];
  const currentDishNum =
    (((activeIndex % DISH_COUNT) + DISH_COUNT) % DISH_COUNT) + 1;

  return (
    <section
      ref={sectionRef}
      id="the-signatures"
      aria-labelledby="the-signatures-heading"
      className="moving-plates-stage relative w-full overflow-x-clip bg-[#050A1F] py-24 text-[#F4EBD9] md:py-32"
    >
      {/* Responsive plate geometry matching exact spec (overrides global zero border-radius via inline styles) */}
      <style>{`
        .moving-plates-stage {
          --plate-d: max(164px, 43vw);
          --plate-g: 28px;
          --plate-pitch: calc(var(--plate-d) + var(--plate-g));
        }
        @media (min-width: 768px) {
          .moving-plates-stage {
            --plate-d: clamp(240px, 31.5vw, 580px);
            --plate-g: clamp(44px, 5.5vw, 108px);
            --plate-pitch: calc(var(--plate-d) + var(--plate-g));
          }
        }
      `}</style>

      {/* Sparse tiny gold/white star pinpoints (scroll naturally with section) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {STARS.map((star, idx) => (
          <span
            key={idx}
            className="absolute"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
            }}
          >
            <span
              className={
                star.twinkle && isRunning ? "sig-bokeh-dot block h-full w-full" : "block h-full w-full"
              }
              style={
                {
                  borderRadius: "9999px",
                  backgroundColor: star.color,
                  boxShadow:
                    star.size >= 1.5 ? `0 0 6px ${star.color}55` : undefined,
                  "--twinkle-dur": star.twinkle?.duration,
                  "--twinkle-delay": star.twinkle?.delay,
                } as React.CSSProperties
              }
            />
          </span>
        ))}
      </div>

      {/* Subtle soft warm radial glow behind the centre plate (gentle scroll drift) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[54%] h-[min(78vw,780px)] w-[min(110vw,1220px)] will-change-transform"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,162,75,0.18) 0%, rgba(1,54,104,0.16) 42%, rgba(5,10,31,0) 72%)",
          transform: motionEnabled
            ? `translate3d(-50%, calc(-50% + ${(scrollShift * -24).toFixed(1)}px), 0)`
            : "translate3d(-50%, -50%, 0)",
        }}
      />

      {/* Header copy with smooth scroll-linked arrival */}
      <div
        className="relative z-10 mx-auto max-w-[920px] px-6 text-center"
        style={{
          opacity: headerVisible ? 1 : 0,
          transform: motionEnabled
            ? headerVisible
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, 26px, 0)"
            : "none",
          transition:
            "opacity 900ms cubic-bezier(0.16, 1, 0.3, 1), transform 900ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
          {"// THE SIGNATURES"}
        </p>
        <h2
          id="the-signatures-heading"
          className="mt-4 font-display text-[clamp(2.4rem,5.2vw,4.4rem)] font-light leading-[1.04] tracking-[-0.015em] text-[#F4EBD9]"
        >
          Crafted icons <em className="italic text-[#C9A24B]">&amp;</em> signature plates.
        </h2>
        <div
          aria-hidden="true"
          className="mx-auto mt-6 h-px w-16 origin-center bg-[#C9A24B]/60"
          style={{
            transform: motionEnabled
              ? headerVisible
                ? "scaleX(1)"
                : "scaleX(0)"
              : "scaleX(1)",
            transition: "transform 1050ms cubic-bezier(0.16, 1, 0.3, 1) 240ms",
          }}
        />
      </div>

      {/* Screen-reader list of all 10 signature dishes */}
      <ul className="sr-only">
        {DISHES.map((dish) => (
          <li key={dish.id}>{dish.name}</li>
        ))}
      </ul>

      {/* Horizontal row of identical circular plates — auto-advancing leftward stepped carousel */}
      <div
        aria-hidden="true"
        className="relative z-10 mt-12 w-full select-none py-10 md:mt-16 md:py-14"
        style={{
          touchAction: "pan-y",
        }}
      >
        <div
          className="relative w-full"
          style={{
            height: "var(--plate-d)",
          }}
        >
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            className="pointer-events-none absolute left-1/2 top-0 flex items-center"
            style={{
              gap: "var(--plate-g)",
              height: "var(--plate-d)",
              transform: `translate3d(calc(var(--plate-d) * -0.5 - var(--plate-pitch) * ${activeIndex}), 0, 0)`,
              transition: isTransitioning
                ? `transform ${STEP_DURATION_MS}ms ${STEP_EASING}`
                : "none",
              willChange: "transform",
            }}
          >
            {TRIPLED_DISHES.map((dish, idx) => {
              const isMiddleCycle = idx >= DISH_COUNT - 1 && idx <= DISH_COUNT * 2;
              return (
                <div
                  key={`${dish.id}-${idx}`}
                  className="relative shrink-0 overflow-hidden bg-[#0A1126]"
                  style={{
                    width: "var(--plate-d)",
                    height: "var(--plate-d)",
                    borderRadius: "9999px",
                    boxShadow:
                      "0 28px 72px -14px rgba(0, 0, 0, 0.78), 0 12px 30px -10px rgba(0, 0, 0, 0.55)",
                    border: "1px solid rgba(201, 162, 75, 0.24)",
                  }}
                >
                  {dish.image ? (
                    <>
                      <Image
                        src={dish.image}
                        alt=""
                        fill
                        draggable={false}
                        loading={isMiddleCycle ? "eager" : "lazy"}
                        sizes="(max-width: 767px) 46vw, 580px"
                        className="object-cover"
                        style={{
                          objectPosition: dish.objectPosition ?? "50% 50%",
                          borderRadius: "9999px",
                        }}
                      />
                      {/* Subtle recessed rim lighting & porcelain vignette */}
                      <div
                        className="absolute inset-0"
                        style={{
                          borderRadius: "9999px",
                          boxShadow:
                            "inset 0 0 0 1px rgba(244, 235, 217, 0.14), inset 0 14px 40px rgba(5, 10, 31, 0.18), inset 0 -22px 46px rgba(5, 10, 31, 0.36)",
                        }}
                      />
                    </>
                  ) : (
                    /* Dark porcelain placeholder plate with subtle gold ceramic rim */
                    <div
                      className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center md:px-12"
                      style={{
                        borderRadius: "9999px",
                        background:
                          "radial-gradient(circle at 38% 30%, #15213E 0%, #0B142B 52%, #070C1D 100%)",
                        boxShadow:
                          "inset 0 0 0 1px rgba(244, 235, 217, 0.08), inset 0 18px 50px rgba(201, 162, 75, 0.06), inset 0 -24px 54px rgba(0, 0, 0, 0.55)",
                      }}
                    >
                      {/* Inner ceramic lip ring */}
                      <div
                        className="pointer-events-none absolute inset-[9%]"
                        style={{
                          borderRadius: "9999px",
                          border: "1px solid rgba(201, 162, 75, 0.28)",
                          boxShadow: "inset 0 0 28px rgba(0, 0, 0, 0.42)",
                        }}
                      />
                      {/* Hairline well ring */}
                      <div
                        className="pointer-events-none absolute inset-[13.5%]"
                        style={{
                          borderRadius: "9999px",
                          border: "1px solid rgba(244, 235, 217, 0.09)",
                        }}
                      />
                      <span className="relative z-10 font-mono text-[9px] uppercase tracking-[0.26em] text-[#C9A24B] md:text-[10px]">
                        {dish.subtitle ?? "SIGNATURE"}
                      </span>
                      <span className="relative z-10 mt-2.5 max-w-[14ch] font-display text-[clamp(1.1rem,2.4vw,2.35rem)] font-light leading-[1.08] tracking-[-0.01em] text-[#F4EBD9] md:mt-3.5">
                        {dish.name}
                      </span>
                      <span
                        className="relative z-10 mt-3 h-px w-8 bg-[#C9A24B]/45 md:mt-4 md:w-12"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active centre-plate dish spotlight caption */}
      <div
        aria-live="off"
        className="relative z-10 mt-2 flex flex-col items-center gap-1 px-6 text-center"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C9A24B]">
          {`${String(currentDishNum).padStart(2, "0")} / ${String(DISH_COUNT).padStart(2, "0")}`}
        </span>
        <p
          key={currentDish.id}
          className="font-display text-[22px] font-light tracking-[-0.01em] text-[#F4EBD9] md:text-[26px]"
        >
          {currentDish.name}
        </p>
      </div>

      {/* Bottom CTA */}
      <div className="relative z-10 mt-7 flex justify-center px-6 md:mt-8">
        <Link
          href="/gallery"
          style={{ borderRadius: "9999px" }}
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border border-[#F4EBD9]/35 bg-transparent px-8 font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4EBD9] transition-colors duration-300 hover:border-[#C9A24B] hover:text-[#C9A24B] focus-visible:border-[#C9A24B] focus-visible:text-[#C9A24B]"
        >
          <span>VIEW THE FULL GALLERY</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

export default MovingPlatesSection;
