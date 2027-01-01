"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";

const SLIDES = [
  {
    src: "/images/hero-poster.png",
    alt: "Signature Cafe Delhi rooftop terrace at dusk overlooking the Yamuna River and Signature Bridge",
  },
  {
    src: "/images/chapter-rooftop.png",
    alt: "Golden hour rooftop terrace with wood pergola, string lights and cane chairs facing the bridge",
  },
  {
    src: "/images/gallery-blue-booths.png",
    alt: "Deep blue velvet banquette booths and marble tables inside Signature Cafe Delhi",
  },
  {
    src: "/images/conversion-night.png",
    alt: "Night view from Signature Cafe rooftop overlooking the illuminated Signature Bridge",
  },
  {
    src: "/images/chapter-tonight.png",
    alt: "Evening lounge with dark wood slat ceiling, blue booths and warm pendant lights",
  },
] as const;

const SLIDE_INTERVAL_MS = 5600;

/**
 * Exact Noren Senigallia Hero two-beat system mixed with our 5-photo slideshow:
 * - Beat 1 (100svh plain flat #061222 Night Navy field):
 *     Giant real white Signature Cafe logo top-left (cleared cleanly on phone/tablet),
 *     middle ~65% intentionally calm & empty, tiny 2-line tracked uppercase labels
 *     pinned in both bottom corners. Zero clutter, zero overlap.
 * - Beat 2 (full-bleed 100svh right underneath — gentle scroll curtain + parallax):
 *     Our 5-photo slow-zooming Signature Cafe slideshow (1.0 -> 1.08),
 *     headline rising line-by-line from a mask, short subtitle + address,
 *     shrinking softly into a framed picture as you scroll deeper!
 */
export function HeroSlideshow() {
  const { motionEnabled } = useMotion();
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [beat2Entered, setBeat2Entered] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [vh, setVh] = useState(800);

  useEffect(() => {
    setVh(window.innerHeight || 800);
    const t = window.setTimeout(() => setEntered(true), 80);
    const onResize = () => setVh(window.innerHeight || 800);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (!motionEnabled) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [motionEnabled]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const y = window.scrollY || 0;
      setScrollY(y);
      if (y > (window.innerHeight || 800) * 0.25) {
        setBeat2Entered(true);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Smooth scroll progress for Beat 1 parallax & Beat 2 framed shrink
  const beat1P = motionEnabled ? Math.max(0, Math.min(1, scrollY / vh)) : 0;
  const beat2Start = Math.max(0, scrollY - vh * 0.9);
  const beat2P = motionEnabled ? Math.max(0, Math.min(1, beat2Start / (vh * 0.95))) : 0;
  const frameInset = motionEnabled ? beat2P * 28 : 0;
  const beat2ParallaxY = motionEnabled
    ? Math.max(-50, Math.min(60, (scrollY - vh) * 0.08))
    : 0;

  return (
    <>
      {/* Beat 1: Exact Noren plain flat #061222 hero field */}
      <section
        aria-label="Signature Cafe Delhi"
        className="relative flex h-[100svh] min-h-[580px] w-full flex-col justify-between overflow-hidden bg-[#061222] px-4 pb-6 pt-[92px] text-[#F3EDE2] sm:px-6 sm:pt-[104px] md:pb-7 md:pt-[110px]"
      >
        {/* Subtle breathing warm dusk horizon glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-24 h-[62vh] w-[66vw]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(232,165,75,0.12) 0%, rgba(126,151,166,0.05) 38%, rgba(6,18,34,0) 70%)",
            transform: motionEnabled
              ? `translate3d(${(beat1P * -28).toFixed(1)}px, ${(beat1P * -22).toFixed(1)}px, 0)`
              : "none",
          }}
        />

        {/* Giant real Signature Cafe logo anchored top-left (cleared below header on phone/tablet/desktop) */}
        <div
          className="relative z-10 w-fit max-w-full will-change-transform"
          style={{
            opacity: entered ? Math.max(0.18, 1 - beat1P * 0.95) : 0,
            transform: motionEnabled
              ? entered
                ? `translate3d(${(beat1P * -22).toFixed(1)}px, ${(beat1P * -42).toFixed(1)}px, 0) scale(${(1 - beat1P * 0.14).toFixed(4)})`
                : "translate3d(-28px, 0, 0)"
              : "none",
            transformOrigin: "top left",
            transitionProperty: entered ? "opacity" : "opacity, transform",
            transitionDuration: entered ? "180ms" : "1100ms",
            transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <h1 className="sr-only">Signature Cafe Delhi</h1>
          <Image
            src="/images/signature-cafe-logo-white.png"
            alt="Signature Cafe"
            width={652}
            height={389}
            priority
            className="h-auto w-[clamp(14rem,62vw,34rem)] sm:w-[clamp(18rem,46vw,34rem)] md:w-[clamp(20rem,40vw,36rem)] select-none"
          />
        </div>

        {/* Tiny 2-line corner micro-labels matching Noren exactly */}
        <div
          className="relative z-10 flex items-end justify-between gap-4 text-[10px] uppercase leading-[1.65] tracking-[0.2em] text-[#F3EDE2]/78 sm:text-[11px]"
          style={{ opacity: Math.max(0.1, 1 - beat1P * 1.15) }}
        >
          <div
            style={{
              opacity: entered ? 1 : 0,
              transform: motionEnabled
                ? entered
                  ? "translate3d(0,0,0)"
                  : "translate3d(-18px,0,0)"
                : "none",
              transition: "opacity 900ms cubic-bezier(0.16,1,0.3,1) 360ms, transform 900ms cubic-bezier(0.16,1,0.3,1) 360ms",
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
                  : "translate3d(18px,0,0)"
                : "none",
              transition: "opacity 900ms cubic-bezier(0.16,1,0.3,1) 440ms, transform 900ms cubic-bezier(0.16,1,0.3,1) 440ms",
            }}
          >
            <p>15A NEW ARUNA NAGAR</p>
            <p>{SITE.hours.display}</p>
          </div>
        </div>
      </section>

      {/* Beat 2: Full-bleed 5-photo slow slideshow shrinking smoothly into a framed picture */}
      <section
        aria-label="Rooftop view facing the Signature Bridge"
        className="relative h-[96svh] min-h-[560px] w-full overflow-hidden bg-[#061222]"
      >
        <div
          className="absolute overflow-hidden bg-[#061222] will-change-transform"
          style={{ inset: `${frameInset.toFixed(1)}px` }}
        >
          <div
            className="absolute inset-0 will-change-transform"
            style={{
              transform: motionEnabled
                ? `translate3d(0, ${beat2ParallaxY.toFixed(1)}px, 0) scale(1.06)`
                : "none",
            }}
          >
            {SLIDES.map((slide, idx) => {
              const isCurrent = idx === active;
              return (
                <div
                  key={slide.src}
                  className="absolute inset-0 transition-opacity duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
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
                "linear-gradient(180deg, rgba(6,18,34,0.36) 0%, rgba(6,18,34,0.14) 42%, rgba(6,18,34,0.72) 100%)",
            }}
          />

          {/* Masked line-rise editorial headline + short line + address */}
          <div className="relative z-10 flex h-full w-full flex-col justify-end px-4 pb-8 pt-20 sm:px-6 md:pb-12">
            <div className="max-w-[780px]">
              <h2 className="font-display text-[clamp(2.6rem,7.2vw,6.2rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F3EDE2]">
                <span className="block overflow-hidden">
                  <span
                    className="block"
                    style={{
                      transform: motionEnabled
                        ? beat2Entered
                          ? "translate3d(0,0,0)"
                          : "translate3d(0,105%,0)"
                        : "none",
                      transition: "transform 950ms cubic-bezier(0.16,1,0.3,1) 60ms",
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
                      transition: "transform 950ms cubic-bezier(0.16,1,0.3,1) 180ms",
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
                    transition: "opacity 850ms cubic-bezier(0.16,1,0.3,1) 340ms",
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
