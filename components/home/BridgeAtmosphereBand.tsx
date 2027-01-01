"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

const DETAILS = [
  { label: "Location", value: "Wongdhen House-15, 15A · Majnu Ka Tilla" },
  { label: "Seating", value: "Open-air rooftop & blue velvet booths" },
  { label: "Kitchen", value: "Himalayan, sushi, pizza, pasta & coffee" },
  { label: "Hours", value: `${SITE.hours.display} · ${SITE.hours.days}` },
] as const;

/**
 * Below Day-to-Night — Velocity-Responsive Sideways Kinetic Band:
 * - Adapted natively from 21st.dev `Scroll Text Marquee` (id 19083) onto our
 *   zero-dependency 60fps direct-DOM rAF loop:
 *     • Continuous opposing horizontal drift responding smoothly to scroll velocity!
 *     • Subtle dynamic skewX tilt proportional to scroll speed (feels physical & tactile!).
 *     • Animated amber stay-cable rule (`scaleX`) + staggered detail reveals below.
 */
export function BridgeAtmosphereBand() {
  const ref = useRef<HTMLElement | null>(null);
  const row1Ref = useRef<HTMLDivElement | null>(null);
  const row2Ref = useRef<HTMLDivElement | null>(null);
  const row3Ref = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);

  const lastScrollY = useRef(0);
  const velocityRef = useRef(0);
  const offsetRef = useRef(0);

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
      { threshold: 0.04 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle ambient velocity drift adapted from 21st.dev Scroll Text Marquee (19083)
  useEffect(() => {
    if (!motionEnabled) return;
    let raf = 0;
    let lastTime = performance.now();
    lastScrollY.current = window.scrollY || 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const curY = window.scrollY || 0;
      const instantV = (curY - lastScrollY.current) / Math.max(dt, 0.016);
      lastScrollY.current = curY;

      // Spring-damp velocity for smooth organic acceleration & settling
      velocityRef.current += (instantV - velocityRef.current) * 0.1;
      const clampedV = Math.max(-2400, Math.min(2400, velocityRef.current));

      // Gentle base idle glide + scroll-velocity kick
      const driftDelta = (1.6 + Math.abs(clampedV) * 0.014) * dt * (clampedV < -80 ? -1 : 1);
      offsetRef.current = (offsetRef.current + driftDelta + 50) % 50;

      const skew = Math.max(-4.5, Math.min(4.5, clampedV * 0.0022));

      if (row1Ref.current) {
        row1Ref.current.style.transform = `translate3d(${(-offsetRef.current * 0.65).toFixed(2)}%, 0, 0) skewX(${(-skew).toFixed(2)}deg)`;
      }
      if (row2Ref.current) {
        row2Ref.current.style.transform = `translate3d(${(-25 + offsetRef.current * 0.55).toFixed(2)}%, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
      if (row3Ref.current) {
        row3Ref.current.style.transform = `translate3d(${(-10 - offsetRef.current * 0.48).toFixed(2)}%, 0, 0) skewX(${(-skew * 0.85).toFixed(2)}deg)`;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motionEnabled]);

  // Direct-DOM scroll-drawn amber rule dividing kinetic text & story
  useScrollFrame((vh) => {
    const el = ref.current;
    const rule = ruleRef.current;
    if (!el || !rule || !motionEnabled) return;
    const rect = el.getBoundingClientRect();
    const p = clamp01((vh * 0.9 - rect.top) / (rect.height * 0.75));
    rule.style.transform = `scaleX(${p.toFixed(4)})`;
  }, motionEnabled);

  return (
    <section
      ref={ref}
      id="the-landmark"
      aria-labelledby="landmark-heading"
      className="relative w-full overflow-hidden border-y border-[#F3EDE2]/12 bg-[#061222] text-[#F3EDE2]"
    >
      {/* Subtle breathing lantern glow behind kinetic marquee */}
      <div
        aria-hidden="true"
        className="sig-lantern-breath pointer-events-none absolute left-1/2 top-[34%] h-[42vh] w-[72vw] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(232,165,75,0.08) 0%, rgba(6,18,34,0) 70%)",
        }}
      />

      {/* 3 Opposing velocity-responsive sideways serif marquee rows (21st.dev 19083 pattern) */}
      <div
        data-cursor="DRIFT"
        className="relative z-10 flex w-full flex-col gap-3 overflow-hidden py-14 select-none md:gap-5 md:py-24"
      >
        <div
          ref={row1Ref}
          className="flex w-max whitespace-nowrap font-display text-[clamp(2.8rem,7.8vw,6.8rem)] font-light leading-[0.94] tracking-[-0.025em] text-[#F3EDE2] will-change-transform"
        >
          {[0, 1, 2, 3].map((k) => (
            <span key={k} className="inline-flex shrink-0 items-center" aria-hidden={k > 1}>
              <span className="pr-8">Majnu Ka Tilla</span>
              <span className="pr-8 italic text-[#E8A54B]">Above the Yamuna</span>
            </span>
          ))}
        </div>

        <div
          ref={row2Ref}
          className="flex w-max whitespace-nowrap font-display text-[clamp(2.8rem,7.8vw,6.8rem)] font-light leading-[0.94] tracking-[-0.025em] text-[#F3EDE2]/45 will-change-transform"
        >
          {[0, 1, 2, 3].map((k) => (
            <span key={k} className="inline-flex shrink-0 items-center" aria-hidden={k > 1}>
              <span className="pr-8">Kothey Momos</span>
              <span className="pr-8 text-[#E8A54B]">·</span>
              <span className="pr-8">Cheese Fondue</span>
              <span className="pr-8 text-[#E8A54B]">·</span>
              <span className="pr-8">Veg Sushi</span>
              <span className="pr-8 text-[#E8A54B]">·</span>
              <span className="pr-8">Butter Tea</span>
              <span className="pr-8 text-[#E8A54B]">·</span>
            </span>
          ))}
        </div>

        <div
          ref={row3Ref}
          className="flex w-max whitespace-nowrap font-display text-[clamp(2.8rem,7.8vw,6.8rem)] font-light leading-[0.94] tracking-[-0.025em] text-[#F3EDE2] will-change-transform"
        >
          {[0, 1, 2, 3].map((k) => (
            <span key={k} className="inline-flex shrink-0 items-center" aria-hidden={k > 1}>
              <span className="pr-8 italic text-[#E8A54B]">Written in steel.</span>
              <span className="pr-8">Served warm.</span>
            </span>
          ))}
        </div>
      </div>

      {/* Scroll-drawn expanding amber stay-cable divider */}
      <div aria-hidden="true" className="relative z-10 mx-auto h-px w-full bg-[#F3EDE2]/12">
        <div
          ref={ruleRef}
          className="h-full w-full origin-left bg-[#E8A54B]/80 will-change-transform"
          style={{ transform: motionEnabled ? "scaleX(0)" : "scaleX(1)" }}
        />
      </div>

      {/* Grounded restaurant story & staggered practical details */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1380px] grid-cols-1 gap-10 px-4 py-14 md:grid-cols-12 md:items-end md:px-6 md:py-20">
        <div
          className="md:col-span-6"
          style={{
            opacity: entered || !motionEnabled ? 1 : 0,
            transform: motionEnabled
              ? entered
                ? "translate3d(0,0,0)"
                : "translate3d(-18px,0,0)"
              : "none",
            transition:
              "opacity 650ms cubic-bezier(0.16,1,0.3,1), transform 650ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8A54B]">
            The Rooftop · Yamuna Bank
          </p>
          <h2
            id="landmark-heading"
            className="mt-3 max-w-[18ch] font-display text-[clamp(2rem,3.6vw,3.1rem)] font-light leading-[1.08]"
          >
            From the narrow lanes of New Aruna Nagar straight to open sky.
          </h2>
          <div className="mt-7 flex flex-wrap items-center gap-7 text-[12px] uppercase tracking-[0.18em]">
            <Link
              href="/the-rooftop"
              data-cursor="OPEN"
              className="text-[#E8A54B] transition-opacity hover:opacity-75"
            >
              ( Explore Rooftop )
            </Link>
            <Link
              href="/visit"
              data-cursor="OPEN"
              className="text-[#F3EDE2]/85 transition-colors hover:text-[#E8A54B]"
            >
              ( Plan Your Visit )
            </Link>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:col-span-6">
          {DETAILS.map((d, idx) => (
            <div
              key={d.label}
              className="border-t border-[#F3EDE2]/16 pt-3"
              style={{
                opacity: entered || !motionEnabled ? 1 : 0,
                transform: motionEnabled
                  ? entered
                    ? "translate3d(0,0,0)"
                    : "translate3d(0,18px,0)"
                  : "none",
                transition: `opacity 600ms cubic-bezier(0.16,1,0.3,1) ${100 + idx * 75}ms, transform 600ms cubic-bezier(0.16,1,0.3,1) ${100 + idx * 75}ms`,
              }}
            >
              <dt className="text-[10px] uppercase tracking-[0.2em] text-[#7E97A6]">
                {d.label}
              </dt>
              <dd className="mt-1.5 text-[14px] leading-[1.5] text-[#F3EDE2]/90">
                {d.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default BridgeAtmosphereBand;
