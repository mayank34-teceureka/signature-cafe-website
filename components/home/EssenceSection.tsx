"use client";

import { useEffect, useRef, useState } from "react";
import { ESSENCE_COPY } from "@/content/site";
import { SideReveal } from "@/components/motion/SideReveal";
import { useMotion } from "@/components/motion/MotionProvider";

/**
 * Noren Guide §4 — Essence / Manifesto elevated with cotton-paper soft lighting
 * and line-by-line staggered ink reveal.
 */
export function EssenceSection() {
  const ref = useRef<HTMLElement | null>(null);
  const { motionEnabled } = useMotion();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Split into natural poetic sentences for gentle staggered arrival
  const sentences = ESSENCE_COPY.manifesto
    .split(/(?<=\.)\s+/)
    .filter(Boolean);

  return (
    <section
      ref={ref}
      id="essence"
      aria-labelledby="essence-heading"
      className="relative flex min-h-[88svh] w-full flex-col justify-between overflow-hidden bg-[#F4EBD9] px-4 py-6 text-[#14202E] md:min-h-[100svh] md:px-5 md:py-6"
    >
      {/* Whisper-soft warm sunlight wash drifting across top-right marble cream */}
      <div
        aria-hidden="true"
        className="sig-ambient-drift pointer-events-none absolute -right-24 -top-28 h-[56vh] w-[52vw]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,162,75,0.12) 0%, rgba(244,235,217,0) 70%)",
        }}
      />

      <h2 id="essence-heading" className="sr-only">
        The Essence
      </h2>

      {/* Top corner labels (~20px desktop / 16px mobile gutter) */}
      <div className="relative z-10 flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] md:text-[11px]">
        <SideReveal direction="left" distance={18}>
          <span className="text-[#14202E]/75">{"// THE ESSENCE"}</span>
        </SideReveal>
        <SideReveal direction="right" distance={18}>
          <span className="text-[#14202E]/55">SIGNATURE</span>
        </SideReveal>
      </div>

      {/* Single centred narrow paragraph (~460px max) with staggered masked sentence reveal */}
      <div className="relative z-10 mx-auto my-auto max-w-[460px] pb-10 text-left sm:text-center md:pb-16">
        <div className="space-y-4">
          {sentences.map((line, i) => (
            <div key={i} className="overflow-hidden">
              <p
                className="font-mono text-[11px] uppercase leading-[1.9] tracking-[0.16em] text-[#14202E] md:text-[12px]"
                style={{
                  opacity: entered ? 1 : 0,
                  transform: motionEnabled
                    ? entered
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, 22px, 0)"
                    : "none",
                  transitionProperty: motionEnabled ? "opacity, transform" : "opacity",
                  transitionDuration: motionEnabled ? "950ms" : "300ms",
                  transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                  transitionDelay: motionEnabled ? `${120 + i * 160}ms` : "0ms",
                }}
              >
                {line}
              </p>
            </div>
          ))}
        </div>

        {/* Hairline gold horizon accent drawing smoothly outward */}
        <div
          aria-hidden="true"
          className="mx-0 mt-10 h-px w-16 origin-left bg-[#C9A24B]/70 sm:mx-auto sm:origin-center"
          style={{
            transform: motionEnabled
              ? entered
                ? "scaleX(1)"
                : "scaleX(0)"
              : "scaleX(1)",
            transition: "transform 1100ms cubic-bezier(0.16, 1, 0.3, 1) 420ms",
          }}
        />
      </div>

      <div aria-hidden="true" className="h-6" />
    </section>
  );
}
