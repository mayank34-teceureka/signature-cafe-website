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

const SLIDE_INTERVAL_MS = 5800;

/**
 * Hero Slideshow (redesign spec):
 * - Slow crossfading slideshow of 5 photos zooming gently 1.0 -> 1.08.
 * - Preloads ONLY the first hero photo (`priority`); lazy-loads the rest.
 * - Headline lines rise cleanly from a mask; one short line + the address.
 * - On scroll, shrinks smoothly into a framed editorial picture.
 */
export function HeroSlideshow() {
  const { motionEnabled } = useMotion();
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [scrollP, setScrollP] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 80);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!motionEnabled) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [motionEnabled]);

  useEffect(() => {
    if (!motionEnabled) {
      setScrollP(0);
      return;
    }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const vh = window.innerHeight || 800;
        setScrollP(Math.max(0, Math.min(1, window.scrollY / (vh * 0.95))));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [motionEnabled]);

  const frameInset = motionEnabled ? scrollP * 32 : 0; // shrinks gently into a framed picture

  return (
    <section
      aria-label="Signature Cafe Delhi"
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-[#061222]"
    >
      {/* Framed picture wrapper shrinking softly on scroll */}
      <div
        className="absolute inset-0 overflow-hidden bg-[#061222] will-change-transform"
        style={{
          inset: `${frameInset.toFixed(1)}px`,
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

        {/* Quiet dusk contrast scrim for crisp readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,18,34,0.45) 0%, rgba(6,18,34,0.16) 40%, rgba(6,18,34,0.72) 100%)",
          }}
        />

        {/* Hero Typography: One large headline rising from a mask, one short line, address */}
        <div className="relative z-10 flex h-full w-full flex-col justify-end px-4 pb-8 pt-28 md:px-6 md:pb-12">
          <div className="max-w-[780px]">
            <h1 className="font-display text-[clamp(3.1rem,7.8vw,6.8rem)] font-light leading-[0.95] tracking-[-0.025em] text-[#F3EDE2]">
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    transform: motionEnabled
                      ? entered
                        ? "translate3d(0,0,0)"
                        : "translate3d(0,105%,0)"
                      : "none",
                    transition: "transform 950ms cubic-bezier(0.16,1,0.3,1) 120ms",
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
                      ? entered
                        ? "translate3d(0,0,0)"
                        : "translate3d(0,105%,0)"
                      : "none",
                    transition: "transform 950ms cubic-bezier(0.16,1,0.3,1) 240ms",
                  }}
                >
                  slower <em className="italic text-[#E8A54B]">up here.</em>
                </span>
              </span>
            </h1>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between md:mt-8">
              <p
                className="max-w-[42ch] text-[15px] leading-[1.55] text-[#F3EDE2]/90 md:text-[17px]"
                style={{
                  opacity: entered ? 1 : 0,
                  transition: "opacity 900ms cubic-bezier(0.16,1,0.3,1) 460ms",
                }}
              >
                A rooftop over the Yamuna, facing the Signature Bridge.
              </p>

              <p
                className="text-[11px] uppercase tracking-[0.18em] text-[#F3EDE2]/75 sm:text-right"
                style={{
                  opacity: entered ? 1 : 0,
                  transition: "opacity 900ms cubic-bezier(0.16,1,0.3,1) 560ms",
                }}
              >
                {SITE.address.line1}, {SITE.address.line2}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSlideshow;
