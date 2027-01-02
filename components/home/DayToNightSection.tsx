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
    targetP: 0.96,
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
 * Day-to-Night Section (08:00 -> 22:00) — IDENTICAL CHOREOGRAPHY ON PHONE & DESKTOP:
 * - Both desktop (`280vh`) and phone (`240vh`) run direct-DOM continuous scroll morphing:
 *     • Continuous ticking serif clock (`08:00 -> 22:00`) + subtle drift
 *     • Smooth cream `#F3EDE2` -> lantern amber `#E8A54B` -> deep night navy `#061222`
 *       (reaches full `#061222` cleanly by p = 0.88 so the Night moment glows in true navy!)
 *     • Continuous crossfading morning -> sunset -> night photography on BOTH mobile & desktop
 *     • All 13 catenary fairy lights switching on ONE BY ONE
 *     • Hairline bottom amber `scaleX` progress bar flush with zero bottom-bar gap!
 */
export function DayToNightSection() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const clockRef = useRef<HTMLParagraphElement | null>(null);
  const sunsetRef = useRef<HTMLDivElement | null>(null);
  const nightRef = useRef<HTMLDivElement | null>(null);
  const sunsetMobileRef = useRef<HTMLDivElement | null>(null);
  const nightMobileRef = useRef<HTMLDivElement | null>(null);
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
    const isDark = p > 0.6;

    // Cream -> Amber (0..0.46) -> Full Night Navy #061222 (0.46..0.88)
    const cream: [number, number, number] = [243, 237, 226];
    const amber: [number, number, number] = [232, 165, 75];
    const navy: [number, number, number] = [6, 18, 34];
    const bgColor =
      p < 0.46
        ? lerpColor(cream, amber, clamp01(p / 0.46))
        : lerpColor(amber, navy, clamp01((p - 0.46) / 0.42));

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
        const drift = isMobile ? -10 : -18;
        clockRef.current.style.transform = `translate3d(0, ${(p * drift).toFixed(1)}px, 0)`;
      }
    }

    const sunsetAlpha = clamp01((p - 0.22) / 0.22).toFixed(3);
    const nightAlpha = clamp01((p - 0.56) / 0.24).toFixed(3);
    if (sunsetRef.current) sunsetRef.current.style.opacity = sunsetAlpha;
    if (nightRef.current) nightRef.current.style.opacity = nightAlpha;
    if (sunsetMobileRef.current) sunsetMobileRef.current.style.opacity = sunsetAlpha;
    if (nightMobileRef.current) nightMobileRef.current.style.opacity = nightAlpha;

    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    if (stringPathRef.current) {
      stringPathRef.current.setAttribute("stroke", isDark ? "#F3EDE2" : "#14202E");
      stringPathRef.current.setAttribute("stroke-opacity", isDark ? "0.28" : "0.14");
    }

    FAIRY_LIGHTS.forEach((bulb) => {
      const threshold = 0.54 + (bulb.i / FAIRY_LIGHTS.length) * 0.34;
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

    const nextIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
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
      <div ref={wrapRef} className="relative h-[240vh] md:h-[280vh]">
        <div
          ref={stickyRef}
          className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden px-4 pb-6 pt-14 md:px-6 md:py-8"
          style={{ backgroundColor: "#F3EDE2", color: "#14202E" }}
        >
          {/* Catenary fairy lights switching on ONE BY ONE */}
          <svg
            viewBox="0 0 100 58"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[78px] w-full md:h-[120px]"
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
                  style={{ transition: "opacity 380ms ease, r 380ms ease" }}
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
                  style={{ transition: "opacity 320ms ease, fill 320ms ease" }}
                />
              </g>
            ))}
          </svg>

          {/* Top eyebrow + mobile jump tabs */}
          <div className="relative z-10 flex flex-col gap-3 pt-4 md:pt-8">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] opacity-75 md:text-[11px]">
              <span>Day to night · Daily</span>
              <span>{currentPhase.label}</span>
            </div>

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
                    className={`relative min-h-[44px] cursor-pointer text-[10px] uppercase tracking-[0.16em] transition-opacity ${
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

          {/* Responsive split matching desktop cadence cleanly */}
          <div className="relative z-10 flex flex-1 flex-col justify-center gap-4 py-3 md:grid md:grid-cols-12 md:items-center md:gap-10 md:py-6">
            <div className="flex flex-col justify-center gap-2 md:col-span-5 md:gap-6">
              <p
                ref={clockRef}
                className="font-display text-[clamp(3.3rem,12vw,8.2rem)] font-light leading-[0.88] tabular-nums tracking-[-0.03em] will-change-transform"
                aria-live="off"
              >
                08:00
              </p>

              {/* Continuous direct-DOM crossfading photo on phone */}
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
                  ref={sunsetMobileRef}
                  className="absolute inset-0 will-change-[opacity]"
                  style={{ opacity: 0 }}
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
                  ref={nightMobileRef}
                  className="absolute inset-0 will-change-[opacity]"
                  style={{ opacity: 0 }}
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

              <div className="min-h-[130px] max-w-[420px] md:min-h-[170px]">
                <h2 className="font-display text-[clamp(1.7rem,5.5vw,2.7rem)] font-light leading-[1.1]">
                  {currentPhase.headline}
                </h2>
                <p className="mt-2 text-[14px] leading-[1.6] opacity-80 md:mt-4 md:text-[15px] md:leading-[1.65]">
                  {currentPhase.body}
                </p>
                <div className="mt-4 md:mt-6">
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

          {/* Flush bottom hairline progress bar matching desktop */}
          <div className="relative z-10 h-px w-full bg-current/18">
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
