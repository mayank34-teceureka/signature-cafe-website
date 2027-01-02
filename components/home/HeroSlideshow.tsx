"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { HairlineBridge } from "@/components/ui/HairlineBridge";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

const SLIDES = [
  {
    src: "/images/hero-poster.png",
    label: "Rooftop · Dusk",
    alt: "Signature Cafe Delhi rooftop terrace at dusk overlooking the Yamuna River and Signature Bridge",
  },
  {
    src: "/images/chapter-rooftop.png",
    label: "Golden Hour",
    alt: "Golden hour rooftop terrace with wood pergola, string lights and cane chairs facing the bridge",
  },
  {
    src: "/images/gallery-blue-booths.png",
    label: "Blue Booths",
    alt: "Deep blue velvet banquette booths and marble tables inside Signature Cafe Delhi",
  },
  {
    src: "/images/conversion-night.png",
    label: "Bridge After Dark",
    alt: "Night view from Signature Cafe rooftop overlooking the illuminated Signature Bridge",
  },
  {
    src: "/images/chapter-tonight.png",
    label: "The Lounge",
    alt: "Evening lounge with dark wood slat ceiling, blue booths and warm pendant lights",
  },
] as const;

const SLIDE_INTERVAL_MS = 5600;

/**
 * Two-beat Noren-inspired hero mixed with our 5-photo Signature Cafe slideshow:
 * - Beat 1 (100svh Night Navy `#061222`):
 *     Single monumental white logo top-left, subtle breathing lantern glow,
 *     architectural HairlineBridge line-figure tucked quietly bottom-right,
 *     two-line tracked uppercase corner labels.
 * - Beat 2 (96svh full-bleed slideshow):
 *     Interactive 5-photo slow-zoom slideshow (swipe or tap dots on phone!),
 *     masked line-rise headline, shrinking gently into a navy frame on scroll.
 *
 * Phone performance:
 * - Zero React setState on scroll — all scroll transforms write directly to DOM refs
 *   inside the shared rAF loop in `lib/useScrollProgress.ts`.
 */
export function HeroSlideshow() {
  const { motionEnabled } = useMotion();
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [beat2Entered, setBeat2Entered] = useState(false);
  const [bridgeDraw, setBridgeDraw] = useState(0);

  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const cornerRef = useRef<HTMLDivElement | null>(null);
  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const beat2EnteredRef = useRef(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 80);
    // Smooth architectural bridge line draw-in once on arrival
    if (!motionEnabled) {
      setBridgeDraw(1);
      return () => window.clearTimeout(t);
    }
    let frame = 0;
    const start = performance.now();
    const duration = 1800;
    const tick = (now: number) => {
      const p = clamp01((now - start) / duration);
      // Cubic ease out
      setBridgeDraw(1 - Math.pow(1 - p, 3));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    const drawDelay = window.setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, 260);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(drawDelay);
      cancelAnimationFrame(frame);
    };
  }, [motionEnabled]);

  useEffect(() => {
    if (!motionEnabled) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [motionEnabled]);

  useScrollFrame((vh, isMobile) => {
    const y = window.scrollY || 0;
    if (!beat2EnteredRef.current && y > vh * 0.22) {
      beat2EnteredRef.current = true;
      setBeat2Entered(true);
    }

    const beat1P = motionEnabled ? clamp01(y / vh) : 0;
    const beat2Start = Math.max(0, y - vh * 0.88);
    const beat2P = motionEnabled ? clamp01(beat2Start / (vh * 0.92)) : 0;

    if (logoWrapRef.current) {
      if (motionEnabled) {
        const tx = isMobile ? beat1P * -10 : beat1P * -22;
        const ty = isMobile ? beat1P * -26 : beat1P * -42;
        const sc = 1 - beat1P * (isMobile ? 0.08 : 0.14);
        logoWrapRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
        logoWrapRef.current.style.opacity = String(Math.max(0.14, 1 - beat1P * 0.95));
      } else {
        logoWrapRef.current.style.transform = "none";
        logoWrapRef.current.style.opacity = "1";
      }
    }

    if (glowRef.current) {
      glowRef.current.style.transform = motionEnabled
        ? `translate3d(${(beat1P * -24).toFixed(1)}px, ${(beat1P * -18).toFixed(1)}px, 0)`
        : "none";
    }

    if (bridgeRef.current) {
      bridgeRef.current.style.opacity = String(
        motionEnabled ? Math.max(0, 0.24 - beat1P * 0.3) : 0.18,
      );
      bridgeRef.current.style.transform = motionEnabled
        ? `translate3d(0, ${(beat1P * -24).toFixed(1)}px, 0)`
        : "none";
    }

    if (cornerRef.current) {
      cornerRef.current.style.opacity = String(Math.max(0.08, 1 - beat1P * 1.18));
    }

    if (frameRef.current) {
      // Slightly tighter inset on phones so the photography stays generous
      const maxInset = isMobile ? 14 : 28;
      const inset = motionEnabled ? beat2P * maxInset : 0;
      frameRef.current.style.inset = `${inset.toFixed(1)}px`;
    }

    if (parallaxRef.current) {
      const py = motionEnabled
        ? Math.max(-36, Math.min(44, (y - vh) * (isMobile ? 0.045 : 0.08)))
        : 0;
      parallaxRef.current.style.transform = motionEnabled
        ? `translate3d(0, ${py.toFixed(1)}px, 0) scale(1.06)`
        : "none";
    }
  });

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 36) return;
    setActive((prev) =>
      diff < 0 ? (prev + 1) % SLIDES.length : (prev - 1 + SLIDES.length) % SLIDES.length,
    );
  };

  return (
    <>
      {/* Beat 1: Plain flat #061222 Night Navy field with single hero logo & quiet HairlineBridge */}
      <section
        aria-label="Signature Cafe Delhi"
        className="sig-shader-dusk relative flex h-[100svh] min-h-[580px] w-full flex-col justify-between overflow-hidden bg-[#061222] px-4 pb-6 pt-[92px] text-[#F3EDE2] sm:px-6 sm:pt-[104px] md:pb-7 md:pt-[110px]"
      >
        {/* Soft breathing warm dusk horizon glow */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="sig-lantern-breath pointer-events-none absolute -bottom-32 -right-24 h-[62vh] w-[66vw]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(232,165,75,0.14) 0%, rgba(126,151,166,0.05) 38%, rgba(6,18,34,0) 70%)",
          }}
        />

        {/* Quiet architectural Signature Bridge line-art (from `hairline` repo) */}
        <div
          ref={bridgeRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-[-6%] bottom-[12%] z-[1] w-[78vw] max-w-[660px] will-change-transform sm:right-[2%] sm:bottom-[10%] sm:w-[54vw]"
          style={{ opacity: 0.22 }}
        >
          <HairlineBridge
            drawProgress={bridgeDraw}
            strokeColor="#F3EDE2"
            accentColor="#E8A54B"
            showAnnotations={false}
          />
        </div>

        {/* Giant real Signature Cafe logo anchored top-left */}
        <div
          ref={logoWrapRef}
          className="relative z-10 w-fit max-w-full origin-top-left will-change-transform"
          style={{
            opacity: entered ? 1 : 0,
            transform: motionEnabled
              ? entered
                ? "translate3d(0, 0, 0)"
                : "translate3d(-24px, 0, 0)"
              : "none",
            transition: entered
              ? "none"
              : "opacity 1100ms cubic-bezier(0.16, 1, 0.3, 1), transform 1100ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <h1 className="sr-only">Signature Cafe Delhi</h1>
          <Image
            src="/images/signature-cafe-logo-white.png"
            alt="Signature Cafe"
            width={652}
            height={389}
            priority
            className="h-auto w-[clamp(14.5rem,64vw,34rem)] select-none sm:w-[clamp(18rem,46vw,34rem)] md:w-[clamp(20rem,40vw,36rem)]"
          />
        </div>

        {/* Tiny 2-line corner micro-labels */}
        <div
          ref={cornerRef}
          className="relative z-10 flex items-end justify-between gap-4 text-[10px] uppercase leading-[1.65] tracking-[0.2em] text-[#F3EDE2]/78 sm:text-[11px]"
        >
          <div
            style={{
              opacity: entered ? 1 : 0,
              transform: motionEnabled
                ? entered
                  ? "translate3d(0,0,0)"
                  : "translate3d(-16px,0,0)"
                : "none",
              transition:
                "opacity 900ms cubic-bezier(0.16,1,0.3,1) 360ms, transform 900ms cubic-bezier(0.16,1,0.3,1) 360ms",
            }}
          >
            <p>ROOFTOP · YAMUNA</p>
            <p>MAJNU KA TILLA</p>
          </div>

          <div
            className="text-right"
            style={{
              opacity: entered ? 1 : 0,
              transform: motionEnabled
                ? entered
                  ? "translate3d(0,0,0)"
                  : "translate3d(16px,0,0)"
                : "none",
              transition:
                "opacity 900ms cubic-bezier(0.16,1,0.3,1) 440ms, transform 900ms cubic-bezier(0.16,1,0.3,1) 440ms",
            }}
          >
            <p>15A NEW ARUNA NAGAR</p>
            <p>{SITE.hours.display}</p>
          </div>
        </div>
      </section>

      {/* Beat 2: Full-bleed swipeable 5-photo slideshow framed on scroll */}
      <section
        aria-label="Rooftop view facing the Signature Bridge"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative h-[94svh] min-h-[540px] w-full overflow-hidden bg-[#061222]"
      >
        <div
          ref={frameRef}
          className="absolute inset-0 overflow-hidden bg-[#061222] will-change-[inset]"
        >
          <div ref={parallaxRef} className="absolute inset-0 will-change-transform">
            {SLIDES.map((slide, idx) => {
              const isCurrent = idx === active;
              return (
                <div
                  key={slide.src}
                  className="absolute inset-0 transition-opacity duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ opacity: isCurrent ? 1 : 0 }}
                  aria-hidden={!isCurrent}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    priority={idx === 0}
                    loading={idx === 0 ? "eager" : "lazy"}
                    sizes="100vw"
                    className={`object-cover object-center ${
                      motionEnabled && isCurrent ? "sig-hero-zoom" : ""
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(6,18,34,0.38) 0%, rgba(6,18,34,0.12) 42%, rgba(6,18,34,0.74) 100%)",
            }}
          />

          {/* Top-right slide label + hairline progress tabs (tappable on phone & desktop) */}
          <div className="relative z-10 flex items-center justify-between px-4 pt-6 sm:px-6 md:pt-8">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#F3EDE2]/78 sm:text-[11px]">
              {String(active + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")} ·{" "}
              {SLIDES[active].label}
            </span>

            <div className="flex items-center gap-2" role="tablist" aria-label="Choose rooftop view">
              {SLIDES.map((slide, idx) => {
                const isCurrent = idx === active;
                return (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`View ${slide.label}`}
                    onClick={() => setActive(idx)}
                    className="group flex min-h-[44px] cursor-pointer items-center px-1"
                  >
                    <span
                      className={`block h-[2px] transition-all duration-500 ${
                        isCurrent
                          ? "w-7 bg-[#E8A54B]"
                          : "w-3 bg-[#F3EDE2]/35 group-hover:bg-[#F3EDE2]/70"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Masked line-rise editorial headline + short line + address */}
          <div className="relative z-10 flex h-[calc(100%-68px)] w-full flex-col justify-end px-4 pb-8 sm:px-6 md:pb-12">
            <div className="max-w-[780px]">
              <h2 className="font-display text-[clamp(2.55rem,7.2vw,6.2rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F3EDE2]">
                <span className="block overflow-hidden">
                  <span
                    className="block"
                    style={{
                      transform: motionEnabled
                        ? beat2Entered
                          ? "translate3d(0,0,0)"
                          : "translate3d(0,105%,0)"
                        : "none",
                      transition: "transform 900ms cubic-bezier(0.16,1,0.3,1) 40ms",
                    }}
                  >
                    Time moves
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    className="block"
                    style={{
                      transform: motionEnabled
                        ? beat2Entered
                          ? "translate3d(0,0,0)"
                          : "translate3d(0,105%,0)"
                        : "none",
                      transition: "transform 900ms cubic-bezier(0.16,1,0.3,1) 150ms",
                    }}
                  >
                    slower <em className="italic text-[#E8A54B]">up here.</em>
                  </span>
                </span>
              </h2>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between md:mt-7">
                <p
                  className="max-w-[42ch] text-[15px] leading-[1.55] text-[#F3EDE2]/90 md:text-[17px]"
                  style={{
                    opacity: beat2Entered || !motionEnabled ? 1 : 0,
                    transition: "opacity 800ms cubic-bezier(0.16,1,0.3,1) 300ms",
                  }}
                >
                  A rooftop over the Yamuna, facing the Signature Bridge.
                </p>

                <p className="text-[11px] uppercase tracking-[0.18em] text-[#F3EDE2]/75 sm:text-right">
                  {SITE.address.line1}, {SITE.address.line2}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default HeroSlideshow;
