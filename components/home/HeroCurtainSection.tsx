"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SITE } from "@/content/site";
import { SideReveal } from "@/components/motion/SideReveal";
import { useMotion } from "@/components/motion/MotionProvider";

const BOKEH_SPECKS = [
  { left: "14%", top: "18%", size: 5, dur: "4.8s", delay: "0.2s" },
  { left: "26%", top: "14%", size: 4, dur: "5.6s", delay: "1.4s" },
  { left: "41%", top: "11%", size: 5, dur: "4.2s", delay: "0.8s" },
  { left: "58%", top: "16%", size: 4, dur: "6.1s", delay: "2.1s" },
  { left: "71%", top: "12%", size: 6, dur: "5.0s", delay: "0.5s" },
  { left: "82%", top: "20%", size: 4, dur: "4.5s", delay: "1.7s" },
];

/**
 * Exact Noren Senigallia Hero elevated with quiet-luxury soft lighting:
 * Band 1 (100svh): Plain flat official Signature Cafe Blue (#013668) infused
 *   with velvet breathing dusk light pools + one-shot specular sheen sweeping
 *   across the real white Signature Cafe logo + tiny 2-line corner micro-labels.
 * Band 2 (100svh): Full-bleed dusk rooftop photograph with smooth scroll
 *   parallax, gentle Ken Burns depth, and faint staggered fairy-light bokeh.
 */
export function HeroCurtainSection() {
  const { motionEnabled } = useMotion();
  const [entered, setEntered] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (!motionEnabled) {
      setEntered(true);
      return;
    }
    const t = window.setTimeout(() => setEntered(true), 120);
    return () => window.clearTimeout(t);
  }, [motionEnabled]);

  useEffect(() => {
    if (!motionEnabled) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrollY(window.scrollY || 0));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [motionEnabled]);

  const vh = typeof window !== "undefined" ? window.innerHeight || 800 : 800;
  const heroProgress = motionEnabled ? Math.max(0, Math.min(1, scrollY / vh)) : 0;
  const logoDriftY = heroProgress * -36;
  const logoFade = Math.max(0.25, 1 - heroProgress * 0.9);

  const photoOffsetY = motionEnabled
    ? Math.max(-70, Math.min(90, (scrollY - vh * 0.85) * 0.095))
    : 0;
  const photoScale = motionEnabled
    ? 1.08 - Math.min(0.06, Math.max(0, (scrollY - vh * 0.35) / (vh * 1.4)) * 0.06)
    : 1;

  return (
    <>
      {/* Band 1: Pure flat exact logo blue #013668 with whisper-soft velvet dusk light */}
      <section
        aria-label="Signature Cafe Delhi"
        className="relative flex h-[100svh] min-h-[600px] w-full flex-col justify-between overflow-hidden bg-[#013668] px-4 pb-6 pt-[88px] text-[#F4EBD9] sm:pt-[96px] md:px-6 md:pb-7 md:pt-[108px]"
      >
        {/* Whisper-soft breathing champagne-gold horizon pool (low opacity, non-distracting) */}
        <div
          aria-hidden="true"
          className="sig-soft-breath pointer-events-none absolute -bottom-32 -right-24 h-[68vh] w-[72vw]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(201,162,75,0.16) 0%, rgba(244,235,217,0.05) 36%, rgba(1,54,104,0) 70%)",
          }}
        />
        {/* Faint cool-to-warm velvet drift behind top-left logo */}
        <div
          aria-hidden="true"
          className="sig-ambient-drift pointer-events-none absolute -left-24 -top-20 h-[62vh] w-[58vw]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(244,235,217,0.085) 0%, rgba(1,54,104,0) 68%)",
          }}
        />

        {/* Real uploaded Signature Cafe logo anchored cleanly BELOW the fixed header (zero phone overlap) */}
        <div
          className="relative z-10 w-fit max-w-full will-change-transform"
          style={{
            opacity: entered ? logoFade : 0,
            transform: motionEnabled
              ? entered
                ? `translate3d(0, ${logoDriftY.toFixed(1)}px, 0)`
                : "translate3d(-32px, 0, 0)"
              : "none",
            transitionProperty: entered ? "opacity" : "opacity, transform",
            transitionDuration: entered ? "240ms" : "1150ms",
            transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <h1 className="sr-only">Signature Cafe Delhi</h1>
          <div className="relative overflow-hidden">
            <Image
              src="/images/signature-cafe-logo-white.png"
              alt="Signature Cafe"
              width={652}
              height={389}
              priority
              className="h-auto w-[clamp(14rem,66vw,34rem)] md:w-[clamp(18rem,38vw,34rem)] select-none"
            />
            {motionEnabled && (
              <span
                aria-hidden="true"
                className="sig-logo-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(201,162,75,0) 0%, rgba(255,244,214,0.28) 50%, rgba(201,162,75,0) 100%)",
                  mixBlendMode: "overlay",
                }}
              />
            )}
          </div>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.24em] text-[#C9A24B]/90 md:mt-5 md:text-[11px]">
            {"// SLOW ROOFTOP · YAMUNA & SIGNATURE BRIDGE"}
          </p>
        </div>

        {/* Tiny 2-line tracked mono corner micro-labels + gentle scroll line */}
        <div
          className="relative z-10 flex items-end justify-between gap-4 font-mono text-[10px] uppercase leading-[1.65] tracking-[0.2em] text-[#F4EBD9]/82 md:text-[11px] md:tracking-[0.22em]"
          style={{
            opacity: Math.max(0.2, 1 - heroProgress * 1.1),
          }}
        >
          <SideReveal direction="left" distance={22} delay={220}>
            <div>
              <p>ROOFTOP · YAMUNA</p>
              <p>MAJNU KA TILLA</p>
            </div>
          </SideReveal>

          {motionEnabled && (
            <div
              aria-hidden="true"
              className="hidden flex-col items-center gap-2 pb-1 text-[#C9A24B]/80 md:flex"
            >
              <span className="text-[9px] tracking-[0.28em]">SCROLL</span>
              <span className="block h-8 w-px overflow-hidden bg-[#F4EBD9]/18">
                <span className="sig-scroll-pulse block h-1/2 w-full bg-[#C9A24B]" />
              </span>
            </div>
          )}

          <SideReveal direction="right" distance={22} delay={280}>
            <div className="text-right">
              <p>15A NEW ARUNA NAGAR</p>
              <p>{SITE.hours.display}</p>
            </div>
          </SideReveal>
        </div>
      </section>

      {/* Band 2: Full-bleed architectural dusk photograph with gentle bokeh & parallax */}
      <section
        aria-label="Rooftop view facing the Signature Bridge over the Yamuna River"
        className="relative h-[100svh] min-h-[580px] w-full overflow-hidden bg-[#002345]"
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: motionEnabled
              ? `translate3d(0, ${photoOffsetY.toFixed(1)}px, 0) scale(${photoScale.toFixed(4)})`
              : "none",
          }}
        >
          <Image
            src="/images/hero-poster.png"
            alt="Signature Cafe Delhi rooftop terrace at dusk overlooking the Yamuna River and Signature Bridge"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Whisper-soft dusk vignette framing the rooftop view */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 65% 42%, rgba(201,162,75,0.08) 0%, rgba(0,35,69,0) 52%, rgba(0,35,69,0.42) 100%)",
          }}
        />

        {/* Delicate soft warm fairy-light bokeh specks echoing rooftop string lights */}
        {motionEnabled && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {BOKEH_SPECKS.map((b, i) => (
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
                      "radial-gradient(circle, rgba(255,228,166,0.68) 0%, rgba(201,162,75,0.18) 38%, rgba(201,162,75,0) 72%)",
                    "--twinkle-dur": b.dur,
                    "--twinkle-delay": b.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
