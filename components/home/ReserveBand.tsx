"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { trackEvent } from "@/lib/analytics";
import { CableLink } from "@/components/ui/CableLink";

/**
 * Reserve Band (redesign spec):
 * - Full-bleed night view slowly scaling up as "Your table's waiting" appears.
 * - Clean CableLink Reserve + Directions actions.
 */
export function ReserveBand() {
  const ref = useRef<HTMLElement | null>(null);
  const { motionEnabled } = useMotion();
  const { openReserve } = useReserve();
  const [scale, setScale] = useState(1);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setEntered(true);
      },
      { threshold: 0.2 },
    );
    io.observe(el);

    if (!motionEnabled) {
      setScale(1);
      return () => io.disconnect();
    }

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
        setScale(1 + p * 0.1);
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

  return (
    <section
      ref={ref}
      id="reserve"
      aria-labelledby="reserve-band-heading"
      className="relative flex min-h-[92svh] w-full items-center overflow-hidden bg-[#061222] px-4 py-24 text-[#F3EDE2] md:px-6"
    >
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: motionEnabled ? `scale(${scale.toFixed(4)})` : "none" }}
      >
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
            "linear-gradient(180deg, rgba(6,18,34,0.42) 0%, rgba(6,18,34,0.58) 55%, rgba(6,18,34,0.82) 100%)",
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
          className="mt-4 font-display text-[clamp(2.8rem,6.4vw,5.4rem)] font-light leading-[0.98] tracking-[-0.02em] text-[#F3EDE2]"
          style={{
            opacity: entered ? 1 : 0,
            transform: motionEnabled
              ? entered
                ? "translate3d(0,0,0)"
                : "translate3d(0,26px,0)"
              : "none",
            transition:
              "opacity 950ms cubic-bezier(0.16,1,0.3,1), transform 950ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          Your table&apos;s <em className="italic text-[#E8A54B]">waiting.</em>
        </h2>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-10">
          <CableLink tone="amber" onClick={() => openReserve("reserve_band")}>
            Reserve a Table
          </CableLink>
          <CableLink
            href={SITE.address.mapsUrl}
            external
            tone="light"
            onClick={() => trackEvent("directions_click", { source: "reserve_band" })}
          >
            Get Directions
          </CableLink>
        </div>
      </div>
    </section>
  );
}

export default ReserveBand;
