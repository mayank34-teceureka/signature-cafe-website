"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMotion } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

export interface CardFanItem {
  imgUrl: string;
  alt: string;
  caption?: string;
  linkUrl?: string;
}

export interface CardFanCarouselProps {
  cards: readonly CardFanItem[];
  className?: string;
}

const MAX_VISIBLE = 7;
const HALF = 3;

const FAN_POSITIONS = [
  { rot: -21, scale: 0.7756, x: -30, y: 7.3, zIndex: 1 },
  { rot: -14, scale: 0.8498, x: -22, y: 4.0, zIndex: 2 },
  { rot: -7, scale: 0.9346, x: -11, y: 1.3, zIndex: 3 },
  { rot: 0, scale: 1.0, x: 0, y: 0.0, zIndex: 10 },
  { rot: 7, scale: 0.9346, x: 11, y: 1.3, zIndex: 3 },
  { rot: 14, scale: 0.8498, x: 22, y: 4.0, zIndex: 2 },
  { rot: 21, scale: 0.7756, x: 30, y: 7.3, zIndex: 1 },
];

function getResponsiveMultiplier(width: number) {
  if (width < 480) return 0.25;
  if (width < 640) return 0.36;
  if (width < 768) return 0.48;
  if (width < 1024) return 0.72;
  return 0.96;
}

function getHeightMultiplier(width: number) {
  let idealPx = 38 * 16;
  if (width < 480) idealPx = 22 * 16;
  else if (width < 640) idealPx = 26 * 16;
  else if (width < 768) idealPx = 28 * 16;
  else if (width < 1024) idealPx = 34 * 16;

  const available = window.innerHeight * 0.65;
  return available >= idealPx ? 1 : available / idealPx;
}

function getSlotConfig(totalCards: number, slot: number) {
  if (totalCards >= MAX_VISIBLE) return FAN_POSITIONS[slot];
  const center = totalCards >> 1;
  const distance = totalCards > 1 ? (slot - center) / center : 0;
  const absDistance = Math.abs(distance);
  return {
    rot: distance * 21,
    scale: 1.0 - 0.2244 * absDistance * absDistance,
    x: distance * 30,
    y: absDistance * absDistance * 7.3,
    zIndex: 10 - Math.abs(slot - center),
  };
}

/**
 * Adapted from 21st.dev `Card Fan Carousel` (id 14896) by @aayush-duhan.
 * - Elastic pop-out fan entrance triggered when scrolled into view (`IntersectionObserver`).
 * - Interactive hover spread (desktop) + swipe/button circular pagination (mobile & desktop).
 * - Respects reduced motion toggle (`useMotion`).
 */
export function CardFanCarousel({ cards, className }: CardFanCarouselProps) {
  const { motionEnabled } = useMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isAnimating = useRef(false);
  const hasEntered = useRef(false);
  const directionRef = useRef<"left" | "right" | null>(null);
  const prevVisible = useRef<Set<number>>(new Set());

  const totalCards = cards.length;
  const needsPagination = totalCards > MAX_VISIBLE;
  const [centerIndex, setCenterIndex] = useState(needsPagination ? HALF : totalCards >> 1);
  const [inView, setInView] = useState(false);

  // Trigger elastic pop-out fan when the visitor scrolls down to the section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const getVisibleMap = useCallback(
    (center: number) => {
      const map = new Map<number, number>();
      if (!needsPagination) {
        cards.forEach((_, i) => map.set(i, i));
        return map;
      }
      for (let slot = 0; slot < MAX_VISIBLE; slot++) {
        map.set((((center + slot - HALF) % totalCards) + totalCards) % totalCards, slot);
      }
      return map;
    },
    [totalCards, needsPagination, cards],
  );

  const cycle = useCallback(
    (direction: "left" | "right") => {
      if (isAnimating.current || !needsPagination) return;
      isAnimating.current = true;
      directionRef.current = direction;
      setCenterIndex((prev) =>
        direction === "right" ? (prev + 1) % totalCards : (prev - 1 + totalCards) % totalCards,
      );
    },
    [totalCards, needsPagination],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !totalCards || !inView) return;

    const cardElements = Array.from(container.querySelectorAll<HTMLElement>(".fan-card"));
    if (!cardElements.length) return;

    const visibleMap = getVisibleMap(centerIndex);
    const previouslyVisible = prevVisible.current;
    const direction = directionRef.current;
    const isFirstMount = !hasEntered.current;
    const multiplier = getResponsiveMultiplier(window.innerWidth);
    const hMult = getHeightMultiplier(window.innerWidth);
    const slotCount = needsPagination ? MAX_VISIBLE : totalCards;
    const config = (slot: number) => getSlotConfig(slotCount, slot);

    if (isFirstMount) isAnimating.current = true;

    let completedCount = 0;
    const visibleCount = visibleMap.size;
    const onCardDone = () => {
      if (++completedCount >= visibleCount) {
        isAnimating.current = false;
        if (isFirstMount) hasEntered.current = true;
      }
    };

    cardElements.forEach((card, cardIndex) => {
      const slot = visibleMap.get(cardIndex);
      const wasVisible = previouslyVisible.has(cardIndex);

      if (slot !== undefined) {
        const { x, y, rot, scale, zIndex } = config(slot);
        const target = {
          x: `${x * multiplier}rem`,
          y: `${y * hMult}rem`,
          rotation: rot,
          scale,
          opacity: 1,
          zIndex,
        };

        if (!motionEnabled) {
          gsap.set(card, target);
          onCardDone();
        } else if (isFirstMount) {
          gsap.set(card, { x: 0, y: `${11 * hMult}rem`, rotation: 0, scale: 0.45, opacity: 0 });
          gsap.to(card, {
            ...target,
            duration: 1.15,
            ease: "elastic.out(1.05,.78)",
            delay: 0.08 + slot * 0.055,
            onComplete: onCardDone,
          });
        } else if (!wasVisible) {
          const enterX = direction === "right" ? 32 : -32;
          gsap.set(card, {
            x: `${enterX}rem`,
            y: `${y * hMult}rem`,
            rotation: direction === "right" ? 26 : -26,
            scale: 0.5,
            opacity: 0,
          });
          gsap.to(card, { ...target, duration: 0.55, ease: "power2.out", onComplete: onCardDone });
        } else {
          gsap.to(card, { ...target, duration: 0.48, ease: "power2.out", onComplete: onCardDone });
        }
      } else if (wasVisible) {
        const exitX = direction === "right" ? -32 : 32;
        gsap.to(card, {
          x: `${exitX}rem`,
          opacity: 0,
          scale: 0.5,
          rotation: direction === "right" ? -26 : 26,
          duration: 0.36,
          ease: "power2.in",
          zIndex: 0,
        });
      } else if (isFirstMount) {
        gsap.set(card, { opacity: 0, scale: 0.3, x: 0, y: 0, zIndex: 0 });
      }
    });

    prevVisible.current = new Set(visibleMap.keys());

    // Hover spread (desktop fine-pointer)
    const visibleEntries: { el: HTMLElement; slot: number }[] = [];
    cardElements.forEach((el, i) => {
      const slot = visibleMap.get(i);
      if (slot !== undefined) visibleEntries.push({ el, slot });
    });
    visibleEntries.sort((a, b) => a.slot - b.slot);

    let activeSlot: number | null = null;
    let leaveTimer: ReturnType<typeof setTimeout> | null = null;
    const centerSlot = visibleEntries.length >> 1;

    const updateHoverLayout = (hoveredSlot: number | null) => {
      const mult = getResponsiveMultiplier(window.innerWidth);
      const hM = getHeightMultiplier(window.innerWidth);

      visibleEntries.forEach(({ el, slot }) => {
        const base = config(slot);
        let targetX = base.x * mult;
        let targetY = base.y * hM;
        let targetRot = base.rot;
        let targetScale = base.scale;
        let delay = 0;

        if (hoveredSlot !== null && motionEnabled) {
          const distance = Math.abs(slot - hoveredSlot);
          delay = distance * 0.02;

          if (slot === hoveredSlot) {
            targetY -= 2.2 * hM;
            targetScale *= 1.09;
          } else {
            const normalized = centerSlot > 0 ? (slot - centerSlot) / centerSlot : 0;
            const pushStrength = 6.5 * (1 - Math.abs(normalized)) * (1 + 0.18 * Math.max(0, 3 - distance));
            if (slot < hoveredSlot) {
              targetX -= pushStrength * mult;
              targetRot -= 2.5 / (distance + 1);
            } else {
              targetX += pushStrength * mult;
              targetRot += 2.5 / (distance + 1);
            }
          }
        }

        gsap.to(el, {
          x: `${targetX}rem`,
          y: `${targetY}rem`,
          rotation: targetRot,
          scale: targetScale,
          duration: 0.48,
          delay,
          ease: "elastic.out(1,.78)",
          overwrite: "auto",
        });
        gsap.set(el, { zIndex: hoveredSlot === slot ? 20 : base.zIndex });
      });
    };

    const enterHandlers = visibleEntries.map(({ el, slot }) => {
      const handler = () => {
        if (isAnimating.current || window.innerWidth < 768) return;
        if (leaveTimer) {
          clearTimeout(leaveTimer);
          leaveTimer = null;
        }
        if (activeSlot !== slot) {
          activeSlot = slot;
          updateHoverLayout(slot);
        }
      };
      el.addEventListener("mouseenter", handler);
      return { el, handler };
    });

    const onMouseLeave = () => {
      if (isAnimating.current) return;
      if (leaveTimer) clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => {
        activeSlot = null;
        updateHoverLayout(null);
      }, 45);
    };
    container.addEventListener("mouseleave", onMouseLeave);

    const onResize = () => {
      if (!isAnimating.current) updateHoverLayout(activeSlot);
    };
    window.addEventListener("resize", onResize);

    return () => {
      enterHandlers.forEach(({ el, handler }) => el.removeEventListener("mouseenter", handler));
      container.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
      if (leaveTimer) clearTimeout(leaveTimer);
    };
  }, [centerIndex, totalCards, getVisibleMap, needsPagination, inView, motionEnabled]);

  const activeCard = cards[centerIndex];

  return (
    <div ref={sectionRef} className={cn("relative z-20 flex w-full flex-col items-center", className)}>
      <div className="flex w-full max-w-[90rem] items-center justify-center overflow-hidden py-12 md:py-14">
        <div
          ref={containerRef}
          className="fan-layout relative flex h-[320px] w-full max-w-[80rem] items-center justify-center sm:h-[380px] md:h-[430px] lg:h-[470px]"
        >
          {cards.map((card, index) => (
            <div
              key={`${card.imgUrl}-${index}`}
              data-cursor="VIEW"
              onClick={() => {
                if (index !== centerIndex) {
                  directionRef.current = index > centerIndex ? "right" : "left";
                  setCenterIndex(index);
                }
              }}
              className="fan-card absolute aspect-[3/4] w-[160px] cursor-pointer overflow-hidden border border-[#14202E]/18 bg-[#061222] opacity-0 shadow-[0_22px_42px_rgba(6,18,34,0.28)] sm:w-[200px] md:w-[235px] lg:w-[265px]"
            >
              <img
                src={card.imgUrl}
                loading="lazy"
                alt={card.alt}
                className="h-full w-full object-cover object-center"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Caption of centered popped photo */}
      {activeCard?.caption ? (
        <p className="mt-2 font-display text-[24px] font-light text-[#14202E] md:text-[28px]">
          {activeCard.caption}
        </p>
      ) : null}

      {needsPagination ? (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => cycle("left")}
            aria-label="Previous photo"
            style={{ borderRadius: "9999px" }}
            className="flex h-11 w-11 cursor-pointer items-center justify-center border border-[#14202E]/22 bg-[#F3EDE2] text-[#14202E] transition-colors hover:border-[#E8A54B] hover:text-[#B57419]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5" aria-label="Fan card position">
            {cards.map((c, i) => (
              <button
                key={c.imgUrl}
                type="button"
                onClick={() => {
                  directionRef.current = i > centerIndex ? "right" : "left";
                  setCenterIndex(i);
                }}
                aria-label={`Show ${c.caption ?? `photo ${i + 1}`}`}
                className="flex min-h-[44px] cursor-pointer items-center px-0.5"
              >
                <span
                  className={cn(
                    "block h-[2px] transition-all duration-300",
                    i === centerIndex ? "w-6 bg-[#E8A54B]" : "w-2 bg-[#14202E]/22",
                  )}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => cycle("right")}
            aria-label="Next photo"
            style={{ borderRadius: "9999px" }}
            className="flex h-11 w-11 cursor-pointer items-center justify-center border border-[#14202E]/22 bg-[#F3EDE2] text-[#14202E] transition-colors hover:border-[#E8A54B] hover:text-[#B57419]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default CardFanCarousel;
