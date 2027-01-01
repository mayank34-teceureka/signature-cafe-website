"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { trackEvent } from "@/lib/analytics";
import { CableLink } from "@/components/ui/CableLink";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

/**
 * Reserve Band — candlelit night terrace scaling gently via direct DOM refs.
 * Zero React re-renders while scrolling on phones.
 */
export function ReserveBand() {
  const ref = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useMotion();
  const { openReserve } = useReserve();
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
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useScrollFrame((vh, isMobile) => {
    const el = ref.current;
    const bg = bgRef.current;
    if (!el || !bg || !motionEnabled) return;
    const rect = el.getBoundingClientRect();
    const p = clamp01((vh - rect.top) / (vh + rect.height));
    const maxBoost = isMobile ? 0.06 : 0.1;
    bg.style.transform = `scale(${(1 + p * maxBoost).toFixed(4)})`;
  }, motionEnabled);

  return (
    <section
      ref={ref}
      id="reserve"
      aria-labelledby="reserve-band-heading"
      className="relative flex min-h-[88svh] w-full items-center overflow-hidden bg-[#061222] px-4 py-24 text-[#F3EDE2] md:min-h-[92svh] md:px-6"
    >
      <div ref={bgRef} className="absolute inset-0 will-change-transform">
        <Image
          src="/images/conversion-night.png"
          alt="Signature Cafe Delhi rooftop table at night facing the illuminated Signature Bridge"
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,18,34,0.42) 0%, rgba(6,18,34,0.58) 55%, rgba(6,18,34,0.84) 100%)",
        }}
      />

      {/* Soft breathing brass-lantern ambient glow behind headline */}
      <div
        aria-hidden="true"
        className="sig-lantern-breath pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 md:h-[520px] md:w-[520px]"
        style={{
          background:
            "radial-gradient(circle, rgba(232,165,75,0.16) 0%, rgba(6,18,34,0) 68%)",
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-[780px] flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="mb-5 h-px w-16 origin-center bg-[#E8A54B]"
          style={{
            transform: motionEnabled
              ? entered
                ? "scaleX(1)"
                : "scaleX(0)"
              : "scaleX(1)",
            transition: "transform 950ms cubic-bezier(0.16,1,0.3,1)",
          }}
        />
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8A54B]">
          Open daily · {SITE.hours.display}
        </p>
        <h2
          id="reserve-band-heading"
          className="mt-4 font-display text-[clamp(2.7rem,6.4vw,5.4rem)] font-light leading-[0.98] tracking-[-0.02em] text-[#F3EDE2]"
          style={{
            opacity: entered || !motionEnabled ? 1 : 0,
            transform: motionEnabled
              ? entered
                ? "translate3d(0,0,0)"
                : "translate3d(0,24px,0)"
              : "none",
            transition:
              "opacity 900ms cubic-bezier(0.16,1,0.3,1), transform 900ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          Your table&apos;s <em className="italic text-[#E8A54B]">waiting.</em>
        </h2>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-8 md:gap-10">
          <span data-cursor="BOOK" className="inline-flex">
            <CableLink tone="amber" onClick={() => openReserve("reserve_band")}>
              Reserve a Table
            </CableLink>
          </span>
          <span data-cursor="OPEN" className="inline-flex">
            <CableLink
              href={SITE.address.mapsUrl}
              external
              tone="light"
              onClick={() => trackEvent("directions_click", { source: "reserve_band" })}
            >
              Get Directions
            </CableLink>
          </span>
        </div>
      </div>
    </section>
  );
}

export default ReserveBand;
