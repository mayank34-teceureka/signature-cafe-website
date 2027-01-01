"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";
import { clamp01, lerpNum, useScrollFrame } from "@/lib/useScrollProgress";

const PHASES = [
  {
    clock: "08:00",
    label: "Morning",
    targetP: 0.08,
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
    targetP: 0.5,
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
    targetP: 0.94,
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
  const y = 12 + Math.sin(t * Math.PI) * 34;
  return { x, y, i };
});

function lerpColor(c1: [number, number, number], c2: [number, number, number], t: number): string {
  const r = Math.round(lerpNum(c1[0], c2[0], t));
  const g = Math.round(lerpNum(c1[1], c2[1], t));
  const b = Math.round(lerpNum(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Day-to-Night Section (08:00 -> 22:00) — FULL DESKTOP & PHONE PARITY:
 * - Both desktop (`280vh`) AND phone (`220vh`) feature a pinned sticky stage with:
 *     • Continuous ticking serif clock (`08:00 -> 22:00`) + subtle vertical drift
 *     • Continuous cream `#F3EDE2` -> lantern amber `#E8A54B` -> night navy `#061222` morph
 *     • Smooth morning -> sunset -> night photo crossfade
 *     • All 13 catenary fairy lights switching on ONE BY ONE
 *     • Hairline bottom amber `scaleX` progress bar
 * - Phone ALSO keeps tappable Morning / Afternoon / Night quick-jump tabs that scroll
 *   smoothly right to that exact phase!
 * - Zero per-frame React re-renders (direct-DOM ref writes in `useScrollFrame`).
 */
export function DayToNightSection() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const clockRef = useRef<HTMLParagraphElement | null>(null);
  const sunsetRef = useRef<HTMLDivElement | null>(null);
  const nightRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const bulbGlowRefs = useRef<(SVGCircleElement | null)[]>([]);
  const bulbCoreRefs = useRef<(SVGCircleElement | null)[]>([]);
  const stringPathRef = useRef<SVGPathElement | null>(null);
  const lastPhaseRef = useRef(0);

  const { motionEnabled } = useMotion();
  const [phaseIdx, setPhaseIdx] = useState(0);

  useScrollFrame((vh, isMobile) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const total = el.offsetHeight - vh;
    if (total <= 0) return;

    const p = clamp01(-rect.top / total);
    const isDark = p > 0.62;

    const cream: [number, number, number] = [243, 237, 226];
    const amber: [number, number, number] = [232, 165, 75];
    const navy: [number, number, number] = [6, 18, 34];
    const bgColor =
      p < 0.5 ? lerpColor(cream, amber, p / 0.5) : lerpColor(amber, navy, (p - 0.5) / 0.5);

    if (stickyRef.current) {
      stickyRef.current.style.backgroundColor = bgColor;
      stickyRef.current.style.color = isDark ? "#F3EDE2" : "#14202E";
    }

    if (clockRef.current) {
      const minutes = Math.round(480 + p * (1320 - 480));
      const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
      const mm = String(Math.floor((minutes % 60) / 5) * 5).padStart(2, "0");
      clockRef.current.textContent = `${hh}:${mm}`;
      if (motionEnabled) {
        const drift = isMobile ? -8 : -18;
        clockRef.current.style.transform = `translate3d(0, ${(p * drift).toFixed(1)}px, 0)`;
      }
    }

    if (sunsetRef.current) {
      sunsetRef.current.style.opacity = clamp01((p - 0.24) / 0.22).toFixed(3);
    }
    if (nightRef.current) {
      nightRef.current.style.opacity = clamp01((p - 0.6) / 0.22).toFixed(3);
    }
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    if (stringPathRef.current) {
      stringPathRef.current.setAttribute("stroke", isDark ? "#F3EDE2" : "#14202E");
      stringPathRef.current.setAttribute("stroke-opacity", isDark ? "0.28" : "0.14");
    }

    FAIRY_LIGHTS.forEach((bulb) => {
      const threshold = 0.58 + (bulb.i / FAIRY_LIGHTS.length) * 0.34;
      const on = p >= threshold;
      const glow = bulbGlowRefs.current[bulb.i];
      const core = bulbCoreRefs.current[bulb.i];
      if (glow) {
        glow.setAttribute("opacity", on ? "0.34" : "0");
        glow.setAttribute("r", on ? (isMobile ? "2.4" : "2.0") : "0.55");
      }
      if (core) {
        core.setAttribute("fill", on ? "#FFE4A6" : isDark ? "#7E97A6" : "#14202E");
        core.setAttribute("opacity", on ? "1" : "0.22");
      }
    });

    const nextIdx = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
    if (nextIdx !== lastPhaseRef.current) {
      lastPhaseRef.current = nextIdx;
      setPhaseIdx(nextIdx);
    }
  });

  const jumpToPhase = (targetP: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + total * targetP,
      behavior: motionEnabled ? "smooth" : "auto",
    });
  };

  const currentPhase = PHASES[phaseIdx];
  const isDarkPhase = phaseIdx === 2;

  return (
    <section
      id="day-to-night"
      aria-label="Day to night at Signature Cafe Delhi"
      className="w-full"
    >
      <div ref={wrapRef} className="relative h-[220vh] md:h-[280vh]">
        <div
          ref={stickyRef}
          className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-4 pb-6 pt-16 md:px-6 md:py-8"
          style={{ backgroundColor: "#F3EDE2", color: "#14202E" }}
        >
          {/* Catenary fairy lights switching on ONE BY ONE on both phone & desktop */}
          <svg
            viewBox="0 0 100 58"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[76px] w-full md:h-[120px]"
            aria-hidden="true"
          >
            <path
              ref={stringPathRef}
              d="M 0 12 Q 50 56 100 12"
              fill="none"
              stroke="#14202E"
              strokeOpacity={0.14}
              strokeWidth="0.28"
            />
            {FAIRY_LIGHTS.map((bulb) => (
              <g key={bulb.i}>
                <circle
                  ref={(el) => {
                    bulbGlowRefs.current[bulb.i] = el;
                  }}
                  cx={bulb.x}
                  cy={bulb.y}
                  r={0.55}
                  fill="#E8A54B"
                  opacity={0}
                  style={{ transition: "opacity 400ms ease, r 400ms ease" }}
                />
                <circle
                  ref={(el) => {
                    bulbCoreRefs.current[bulb.i] = el;
                  }}
                  cx={bulb.x}
                  cy={bulb.y}
                  r={0.72}
                  fill="#14202E"
                  opacity={0.22}
                  style={{ transition: "opacity 340ms ease, fill 340ms ease" }}
                />
              </g>
            ))}
          </svg>

          {/* Top eyebrow + mobile tappable phase scrubber */}
          <div className="relative z-10 flex flex-col gap-3 pt-2 md:pt-8">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] opacity-75 md:text-[11px]">
              <span>Day to night · Daily</span>
              <span>{currentPhase.label}</span>
            </div>

            {/* Quick-jump tabs visible on phone/tablet */}
            <div
              role="tablist"
              aria-label="Jump to time of day"
              className="grid grid-cols-3 border-b border-current/20 md:hidden"
            >
              {PHASES.map((phase, idx) => {
                const active = idx === phaseIdx;
                return (
                  <button
                    key={phase.clock}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => jumpToPhase(phase.targetP)}
                    className={`relative min-h-[38px] cursor-pointer text-[10px] uppercase tracking-[0.16em] transition-opacity ${
                      active ? "font-medium opacity-100" : "opacity-55"
                    }`}
                  >
                    {phase.label}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-center transition-transform duration-300"
                      style={{
                        backgroundColor: isDarkPhase ? "#E8A54B" : "#14202E",
                        transform: active ? "scaleX(1)" : "scaleX(0)",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Responsive split: stacked compactly on phone, 5/7 grid on desktop */}
          <div className="relative z-10 flex flex-1 flex-col justify-center gap-4 py-3 md:grid md:grid-cols-12 md:items-center md:gap-10 md:py-6">
            {/* Clock + headline + body */}
            <div className="flex flex-col justify-center gap-2 md:col-span-5 md:gap-6">
              <p
                ref={clockRef}
                className="font-display text-[clamp(3.1rem,11vw,8.2rem)] font-light leading-[0.88] tabular-nums tracking-[-0.03em] will-change-transform"
                aria-live="off"
              >
                08:00
              </p>

              {/* Crossfading photo sits right below clock on phone, right column on desktop */}
              <div className="relative my-2 aspect-[4/3] w-full overflow-hidden bg-[#061222] md:hidden">
                <Image
                  src={PHASES[0].image}
                  alt={PHASES[0].alt}
                  fill
                  loading="eager"
                  sizes="100vw"
                  className="object-cover object-center"
                />
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{ opacity: phaseIdx >= 1 ? 1 : 0 }}
                >
                  <Image
                    src={PHASES[1].image}
                    alt={PHASES[1].alt}
                    fill
                    loading="eager"
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </div>
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{ opacity: phaseIdx === 2 ? 1 : 0 }}
                >
                  <Image
                    src={PHASES[2].image}
                    alt={PHASES[2].alt}
                    fill
                    loading="eager"
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </div>
              </div>

              <div className="min-h-[120px] max-w-[420px] md:min-h-[170px]">
                <h2 className="font-display text-[clamp(1.6rem,5.5vw,2.7rem)] font-light leading-[1.1]">
                  {currentPhase.headline}
                </h2>
                <p className="mt-2 text-[14px] leading-[1.58] opacity-80 md:mt-4 md:text-[15px] md:leading-[1.65]">
                  {currentPhase.body}
                </p>
                <div className="mt-3 md:mt-6">
                  <CableLink
                    href={currentPhase.href}
                    tone={isDarkPhase ? "light" : "dark"}
                  >
                    {currentPhase.cta}
                  </CableLink>
                </div>
              </div>
            </div>

            {/* Desktop crossfading rooftop photo */}
            <div className="relative hidden h-[64vh] w-full overflow-hidden bg-[#061222] md:col-span-7 md:block">
              <Image
                src={PHASES[0].image}
                alt={PHASES[0].alt}
                fill
                loading="lazy"
                sizes="55vw"
                className="object-cover object-center"
              />
              <div
                ref={sunsetRef}
                className="absolute inset-0 will-change-[opacity]"
                style={{ opacity: 0 }}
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
                ref={nightRef}
                className="absolute inset-0 will-change-[opacity]"
                style={{ opacity: 0 }}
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

          {/* Bottom hairline progress bar (visible on phone & desktop) */}
          <div className="relative z-10 mb-14 h-px w-full bg-current/18 md:mb-0">
            <div
              ref={barRef}
              className="h-full origin-left bg-[#E8A54B] will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default DayToNightSection;
