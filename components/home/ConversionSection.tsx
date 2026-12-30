"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CONVERSION_BAND_COPY, SITE } from "@/content/site";
import { trackEvent } from "@/lib/analytics";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { SideReveal } from "@/components/motion/SideReveal";
import { useMotion } from "@/components/motion/MotionProvider";
import { BracketLink } from "@/components/ui/BracketLink";

const NIGHT_BOKEH = [
  { left: "18%", top: "24%", size: 4, dur: "5.2s", delay: "0.4s" },
  { left: "34%", top: "14%", size: 5, dur: "4.6s", delay: "1.2s" },
  { left: "52%", top: "18%", size: 4, dur: "6.0s", delay: "2.0s" },
  { left: "72%", top: "12%", size: 5, dur: "4.9s", delay: "0.7s" },
  { left: "86%", top: "22%", size: 4, dur: "5.5s", delay: "1.6s" },
];

/**
 * Noren Guide §6 — Around the Table / Conversion elevated with slow scroll
 * parallax, warm rooftop candle-amber ambient glow, and gentle night bokeh.
 */
export function ConversionSection() {
  const { openReserve } = useReserve();
  const { motionEnabled } = useMotion();
  const ref = useRef<HTMLElement | null>(null);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    if (!motionEnabled) {
      setParallaxY(0);
      return;
    }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        setParallaxY(Math.max(-24, Math.min(24, norm * -22)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [motionEnabled]);

  return (
    <section
      ref={ref}
      id="reserve-band"
      aria-label="Reserve a Table"
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#002345] px-4 py-20 text-[#F4EBD9] md:px-5"
    >
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: motionEnabled
            ? `translate3d(0, ${parallaxY.toFixed(1)}px, 0) scale(1.06)`
            : "none",
        }}
      >
        <Image
          src="/images/conversion-night.png"
          alt="Signature Cafe Delhi rooftop at night overlooking the illuminated Signature Bridge reflected on the Yamuna"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* Calm dark readability scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,35,69,0.52) 0%, rgba(0,35,69,0.44) 42%, rgba(0,35,69,0.82) 100%)",
        }}
      />

      {/* Soft breathing candle-amber pool floating softly behind the night copy */}
      <div
        aria-hidden="true"
        className="sig-soft-breath pointer-events-none absolute -bottom-24 right-0 h-[62vh] w-[54vw]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,162,75,0.18) 0%, rgba(201,162,75,0.04) 45%, rgba(0,35,69,0) 72%)",
        }}
      />

      {/* Distant warm bokeh twinkle specks */}
      {motionEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {NIGHT_BOKEH.map((b, i) => (
            <span
              key={i}
              className="sig-bokeh-dot absolute block"
              style={
                {
                  left: b.left,
                  top: b.top,
                  width: `${b.size * 6}px`,
                  height: `${b.size * 6}px`,
                  background:
                    "radial-gradient(circle, rgba(255,226,158,0.62) 0%, rgba(201,162,75,0.16) 40%, rgba(201,162,75,0) 74%)",
                  "--twinkle-dur": b.dur,
                  "--twinkle-delay": b.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      <div className="relative z-10 grid w-full grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-4">
        {/* Left-middle label */}
        <div className="md:col-span-5">
          <SideReveal direction="left" distance={20}>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4EBD9]/88">
              {"// AROUND THE TABLE"}
            </p>
          </SideReveal>
        </div>

        {/* Right narrow paragraph (~450px) + wide-gap bracket links */}
        <div className="space-y-9 md:col-span-6 md:col-start-7">
          <SideReveal direction="right" distance={24}>
            <p className="max-w-[450px] font-mono text-[11px] uppercase leading-[1.85] tracking-[0.16em] text-[#F4EBD9] md:text-[12px]">
              The bridge is lit. Your table&apos;s waiting. {CONVERSION_BAND_COPY.body}
            </p>
          </SideReveal>

          <SideReveal direction="right" distance={18} delay={140}>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between md:max-w-[540px]">
              <BracketLink
                type="button"
                tone="light"
                onClick={() => openReserve("conversion_band")}
              >
                {SITE.ctaLabels.reserve}
              </BracketLink>
              <BracketLink
                href={SITE.address.mapsUrl}
                external
                tone="light"
                onClick={() => trackEvent("directions_click", { source: "conversion_band" })}
              >
                {SITE.ctaLabels.directions}
              </BracketLink>
            </div>
          </SideReveal>
        </div>
      </div>
    </section>
  );
}
