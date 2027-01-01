"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";

const PHASES = [
  {
    clock: "08:00",
    label: "Morning",
    headline: "Coffee, butter tea & quiet WiFi.",
    body: "All-day Tibetan breakfast on sunlit marble before Majnu Ka Tilla wakes up. Work-friendly booths indoors and crisp river air outside.",
    image: "/images/chapter-rooftop.png",
    alt: "Open rooftop terrace at Signature Cafe Delhi in soft morning light",
    cta: "Breakfast menu",
    href: "/menu?breakfast=1",
  },
  {
    clock: "15:00",
    label: "Afternoon",
    headline: "Kothey momos, sushi & cold coffee.",
    body: "One table, every craving. Share pan-seared momos, veg sushi, smash burgers, pasta and wood-fired pizza across an unhurried afternoon.",
    image: "/images/hero-poster.png",
    alt: "Signature Cafe terrace facing the Signature Bridge at golden hour sunset",
    cta: "Explore full menu",
    href: "/menu",
  },
  {
    clock: "20:00",
    label: "Night",
    headline: "Fondue under the lit bridge.",
    body: "Fairy lights switch on overhead, blue velvet booths glow inside, and warm cheese fondue arrives as the Yamuna turns dark below.",
    image: "/images/conversion-night.png",
    alt: "Night rooftop table lit by a brass lantern facing the illuminated Signature Bridge",
    cta: "See tonight",
    href: "/tonight",
  },
] as const;

const FAIRY_LIGHTS = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  const x = 6 + t * 88;
  // Gentle catenary sag
  const y = 12 + Math.sin(t * Math.PI) * 34;
  return { x, y, i };
});

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(c1: [number, number, number], c2: [number, number, number], t: number): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Iconic Moment #2 — Pinned Day-to-Night Section (08:00 -> 22:00).
 * - Desktop: pinned scroll section where:
 *     • Large serif clock ticks continuously 08:00 -> 22:00
 *     • Background interpolates warm cream #F3EDE2 -> lantern amber #E8A54B -> night navy #061222
 *     • Rooftop photo crossfades morning -> sunset -> night
 *     • Fairy lights switch on ONE BY ONE at evening
 *     • Text shifts smoothly (folds in all-day kitchen, work-friendly & evening info!)
 * - Mobile: three clean stacked panels with gentle fades and NO long pin.
 */
export function DayToNightSection() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useMotion();
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) {
        setP(0);
        return;
      }
      setP(Math.max(0, Math.min(1, -rect.top / total)));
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
  }, []);

  // Clock: 08:00 (480 min) -> 22:00 (1320 min)
  const minutes = Math.round(480 + p * (1320 - 480));
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(Math.floor((minutes % 60) / 5) * 5).padStart(2, "0");
  const clockStr = `${hh}:${mm}`;

  // Background interpolation: #F3EDE2 (243,237,226) -> #E8A54B (232,165,75) -> #061222 (6,18,34)
  const cream: [number, number, number] = [243, 237, 226];
  const amber: [number, number, number] = [232, 165, 75];
  const navy: [number, number, number] = [6, 18, 34];

  const bgColor =
    p < 0.5 ? lerpColor(cream, amber, p / 0.5) : lerpColor(amber, navy, (p - 0.5) / 0.5);
  const isDark = p > 0.62;
  const textColor = isDark ? "#F3EDE2" : "#14202E";
  const mutedColor = isDark ? "rgba(243,237,226,0.72)" : "rgba(20,32,46,0.72)";

  // Photo crossfades
  const alphaSunset = Math.max(0, Math.min(1, (p - 0.25) / 0.22));
  const alphaNight = Math.max(0, Math.min(1, (p - 0.62) / 0.22));

  // Fairy lights start turning on one by one around 17:30 (p ~ 0.62 -> 0.94)
  const phaseIdx = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
  const currentPhase = PHASES[phaseIdx];

  return (
    <section aria-label="Day to night at Signature Cafe Delhi" className="w-full">
      {/* Desktop pinned scroll experience */}
      <div ref={wrapRef} className="relative hidden md:block md:h-[290vh]">
        <div
          className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-6 py-8 transition-colors duration-200"
          style={{ backgroundColor: bgColor, color: textColor }}
        >
          {/* Catenary fairy lights switching on ONE BY ONE at night */}
          <svg
            viewBox="0 0 100 58"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[120px] w-full"
            aria-hidden="true"
          >
            <path
              d="M 0 12 Q 50 56 100 12"
              fill="none"
              stroke={isDark ? "#F3EDE2" : "#14202E"}
              strokeOpacity={isDark ? 0.28 : 0.14}
              strokeWidth="0.22"
            />
            {FAIRY_LIGHTS.map((bulb) => {
              const threshold = 0.6 + (bulb.i / FAIRY_LIGHTS.length) * 0.32;
              const on = p >= threshold;
              return (
                <g key={bulb.i}>
                  <circle
                    cx={bulb.x}
                    cy={bulb.y}
                    r={on ? 1.85 : 0.55}
                    fill="#E8A54B"
                    opacity={on ? 0.26 : 0}
                    style={{ transition: "opacity 420ms ease, r 420ms ease" }}
                  />
                  <circle
                    cx={bulb.x}
                    cy={bulb.y}
                    r="0.62"
                    fill={on ? "#FFE4A6" : isDark ? "#7E97A6" : "#14202E"}
                    opacity={on ? 1 : 0.22}
                    style={{ transition: "opacity 360ms ease, fill 360ms ease" }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Top eyebrow */}
          <div className="relative z-10 flex items-center justify-between pt-8 text-[11px] uppercase tracking-[0.2em]">
            <span style={{ color: mutedColor }}>Day to night · Daily</span>
            <span style={{ color: mutedColor }}>{currentPhase.label}</span>
          </div>

          {/* Middle split: Giant running serif clock + copy left, crossfading rooftop photo right */}
          <div className="relative z-10 grid flex-1 grid-cols-12 items-center gap-10 py-6">
            <div className="col-span-5 flex flex-col justify-center gap-6">
              <p
                className="font-display text-[clamp(4.4rem,8.4vw,8.2rem)] font-light leading-[0.88] tabular-nums tracking-[-0.03em] will-change-transform"
                style={{
                  transform: motionEnabled
                    ? `translate3d(0, ${(p * -18).toFixed(1)}px, 0)`
                    : "none",
                }}
                aria-live="off"
              >
                {clockStr}
              </p>

              <div className="min-h-[170px] max-w-[420px]">
                <h2 className="font-display text-[clamp(1.9rem,3vw,2.7rem)] font-light leading-[1.1]">
                  {currentPhase.headline}
                </h2>
                <p
                  className="mt-4 text-[15px] leading-[1.65]"
                  style={{ color: mutedColor }}
                >
                  {currentPhase.body}
                </p>
                <div className="mt-6">
                  <CableLink
                    href={currentPhase.href}
                    tone={isDark ? "light" : "dark"}
                  >
                    {currentPhase.cta}
                  </CableLink>
                </div>
              </div>
            </div>

            <div className="relative col-span-7 h-[64vh] w-full overflow-hidden bg-[#061222]">
              <Image
                src={PHASES[0].image}
                alt={PHASES[0].alt}
                fill
                loading="lazy"
                sizes="55vw"
                className="object-cover object-center"
              />
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{ opacity: alphaSunset }}
              >
                <Image
                  src={PHASES[1].image}
                  alt={PHASES[1].alt}
                  fill
                  loading="lazy"
                  sizes="55vw"
                  className="object-cover object-center"
                />
              </div>
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{ opacity: alphaNight }}
              >
                <Image
                  src={PHASES[2].image}
                  alt={PHASES[2].alt}
                  fill
                  loading="lazy"
                  sizes="55vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Bottom hairline progress */}
          <div className="relative z-10 h-px w-full bg-current/15">
            <div
              className="h-full origin-left bg-[#E8A54B]"
              style={{
                transform: `scaleX(${(motionEnabled ? p : 0.5).toFixed(4)})`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile: 3 clean stacked panels, gentle fades, NO long pin */}
      <div className="md:hidden">
        {PHASES.map((phase, idx) => {
          const darkPanel = idx === 2;
          const amberPanel = idx === 1;
          const bg = darkPanel ? "#061222" : amberPanel ? "#E8A54B" : "#F3EDE2";
          const fg = darkPanel ? "#F3EDE2" : "#14202E";
          return (
            <article
              key={phase.clock}
              className="w-full px-4 py-12"
              style={{ backgroundColor: bg, color: fg }}
            >
              <div className="mb-4 flex items-baseline justify-between">
                <span className="font-display text-[44px] font-light leading-none tabular-nums">
                  {phase.clock}
                </span>
                <span className="text-[11px] uppercase tracking-[0.2em] opacity-75">
                  {phase.label}
                </span>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#061222]">
                <Image
                  src={phase.image}
                  alt={phase.alt}
                  fill
                  loading="lazy"
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>

              <h2 className="mt-6 font-display text-[28px] font-light leading-[1.12]">
                {phase.headline}
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.6] opacity-80">
                {phase.body}
              </p>
              <div className="mt-4">
                <CableLink href={phase.href} tone={darkPanel ? "light" : "dark"}>
                  {phase.cta}
                </CableLink>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default DayToNightSection;
