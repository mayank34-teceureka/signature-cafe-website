"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

const ESSENCE_TEXT =
  "A slow rooftop above the Yamuna in Majnu Ka Tilla. Tibetan breakfast and espresso in morning light, kothey momos and sushi across the afternoon, warm cheese fondue as the Signature Bridge lights up outside.";

const WORDS = ESSENCE_TEXT.split(" ");

/**
 * Essence Manifesto (redesign spec):
 * - Flat Warm Cream (#F3EDE2) with generous space.
 * - Words brighten one by one as the visitor scrolls through & reads them.
 * - Fully readable at 100% opacity when motion is reduced/off.
 */
export function EssenceScroll() {
  const ref = useRef<HTMLElement | null>(null);
  const { motionEnabled } = useMotion();
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (!motionEnabled) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Starts brightening when section enters lower 82% of screen, finishes by upper 22%
      const start = vh * 0.82;
      const end = vh * 0.18;
      const p = (start - rect.top) / (start - end + rect.height * 0.25);
      setProgress(Math.max(0, Math.min(1, p)));
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [motionEnabled]);

  return (
    <section
      ref={ref}
      id="essence"
      aria-labelledby="essence-heading"
      className="flex min-h-[78svh] w-full flex-col justify-center bg-[#F3EDE2] px-4 py-24 text-[#14202E] md:min-h-[88svh] md:px-6 md:py-32"
    >
      <div className="mx-auto max-w-[920px]">
        <p
          id="essence-heading"
          className="mb-8 text-[11px] uppercase tracking-[0.22em] text-[#7E97A6]"
          style={{
            letterSpacing: motionEnabled ? `${(0.14 + progress * 0.14).toFixed(3)}em` : "0.22em",
            opacity: motionEnabled ? Math.max(0.4, progress * 1.2) : 1,
          }}
        >
          Signature Cafe · Majnu Ka Tilla
        </p>

        <p className="font-display text-[clamp(1.9rem,4.2vw,3.6rem)] font-light leading-[1.2] tracking-[-0.015em]">
          {WORDS.map((word, idx) => {
            const threshold = idx / WORDS.length;
            const localAlpha = !motionEnabled
              ? 1
              : Math.max(0.18, Math.min(1, (progress - threshold * 0.92) / 0.14));
            return (
              <span
                key={`${word}-${idx}`}
                className="inline-block pr-[0.26em] transition-opacity duration-200"
                style={{ opacity: localAlpha }}
              >
                {word}
              </span>
            );
          })}
        </p>

        {/* Scroll-drawn expanding bridge-cable rule */}
        <div aria-hidden="true" className="mt-12 h-px w-full bg-[#14202E]/10">
          <div
            className="h-full origin-left bg-[#E8A54B]"
            style={{ transform: `scaleX(${(motionEnabled ? progress : 1).toFixed(4)})` }}
          />
        </div>
      </div>
    </section>
  );
}

export default EssenceScroll;
