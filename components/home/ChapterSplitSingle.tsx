"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useMotion } from "@/components/motion/MotionProvider";
import { SideReveal } from "@/components/motion/SideReveal";
import { BracketLink } from "@/components/ui/BracketLink";

export interface ChapterSplitSingleProps {
  id?: string;
  eyebrow: string;
  indexLabel: string;
  headline: string;
  body: string;
  image: string;
  imageAlt: string;
  footnote?: string;
  ctaLabel?: string;
  ctaHref: string;
  mirrored?: boolean;
  priority?: boolean;
}

/**
 * Single Noren 50/50 split chapter — matches `ChapterStorySection` styling exactly
 * so editorial bands (such as MovingPlatesSection) can sit seamlessly between chapters.
 */
export function ChapterSplitSingle({
  id,
  eyebrow,
  indexLabel,
  headline,
  body,
  image,
  imageAlt,
  footnote,
  ctaLabel = "Explore",
  ctaHref,
  mirrored = false,
  priority = false,
}: ChapterSplitSingleProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { motionEnabled } = useMotion();
  const [revealed, setRevealed] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.16 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!motionEnabled) {
      setTilt({ x: 0, y: 0 });
      return;
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ x: nx * -8, y: ny * -8 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [motionEnabled]);

  const formattedEyebrow = eyebrow.startsWith("//") ? eyebrow : `// ${eyebrow}`;

  return (
    <section
      ref={sectionRef}
      id={id}
      className="w-full bg-[#F4EBD9] text-[#14202E]"
    >
      {/* Desktop Noren 50/50 Split */}
      <div className="hidden min-h-[100svh] w-full md:grid md:grid-cols-2">
        {/* Cream Editorial Half */}
        <div
          className={`relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#F4EBD9] px-5 py-6 ${
            mirrored ? "md:order-2" : "md:order-1"
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-[52vh] w-[52vh] transition-opacity duration-700"
            style={{
              background:
                "radial-gradient(circle, rgba(201,162,75,0.16) 0%, rgba(244,235,217,0) 70%)",
              opacity: revealed ? 0.85 : 0.35,
            }}
          />

          {/* Top-left eyebrow & top-right index */}
          <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em]">
            <span className="text-[#14202E]/75">{formattedEyebrow}</span>
            <span className="text-[#C9A24B]">{indexLabel}</span>
          </div>

          {/* Low-left anchored ~360px copy column */}
          <div className="relative z-10 mt-auto mb-16 max-w-[360px]">
            <SideReveal direction={mirrored ? "right" : "left"} distance={24}>
              <h2 className="font-mono text-[11px] uppercase leading-[1.55] tracking-[0.18em] text-[#14202E] md:text-[12px]">
                {headline}
              </h2>
              <div
                aria-hidden="true"
                className="my-6 h-px w-11 origin-left bg-[#C9A24B]/70 transition-transform duration-700"
                style={{
                  transform: motionEnabled
                    ? revealed
                      ? "scaleX(1)"
                      : "scaleX(0)"
                    : "scaleX(1)",
                }}
              />
              <p className="font-mono text-[11px] uppercase leading-[1.7] tracking-[0.15em] text-[#14202E]/80 md:text-[12px]">
                {body}
              </p>
              {footnote ? (
                <p className="mt-5 font-mono text-[10px] uppercase leading-[1.65] tracking-[0.14em] text-[#14202E]/55">
                  {footnote}
                </p>
              ) : null}
            </SideReveal>
          </div>

          {/* Bottom-left [ Explore ] */}
          <div className="relative z-10 flex items-center justify-between">
            <BracketLink href={ctaHref} tone="dark">
              {ctaLabel}
            </BracketLink>
          </div>
        </div>

        {/* Full-Height Edge-to-Edge Photograph Half */}
        <div
          className={`relative min-h-[100svh] w-full overflow-hidden bg-[#002345] ${
            mirrored ? "md:order-1" : "md:order-2"
          }`}
        >
          <div
            className="absolute inset-0 will-change-[clip-path,transform]"
            style={{
              clipPath: motionEnabled
                ? revealed
                  ? "inset(0 0 0 0)"
                  : "inset(6% 0 0 0)"
                : "inset(0 0 0 0)",
              transform: motionEnabled
                ? `translate3d(${tilt.x.toFixed(1)}px, ${tilt.y.toFixed(1)}px, 0) scale(${
                    revealed ? "1.04" : "1.10"
                  })`
                : "none",
              transitionProperty: motionEnabled ? "clip-path, transform" : "none",
              transitionDuration: motionEnabled ? "1050ms, 520ms" : "0ms",
              transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority={priority}
              sizes="50vw"
              className="object-cover object-center"
            />
          </div>

          {/* Whisper-soft warm edge vignette matching night mood */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,35,69,0) 56%, rgba(0,35,69,0.28) 100%)",
            }}
          />
        </div>
      </div>

      {/* Mobile Adaptation: photo first, then full-width cream text block */}
      <article className="relative flex w-full flex-col bg-[#F4EBD9] md:hidden">
        <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-[#002345]">
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority={priority}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,35,69,0) 65%, rgba(0,35,69,0.26) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 w-full space-y-6 bg-[#F4EBD9] px-4 py-10">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className="text-[#14202E]/70">{formattedEyebrow}</span>
            <span className="text-[#C9A24B]">{indexLabel}</span>
          </div>

          <SideReveal direction={mirrored ? "right" : "left"} distance={20}>
            <h2 className="font-mono text-[11px] uppercase leading-[1.55] tracking-[0.16em] text-[#14202E]">
              {headline}
            </h2>
            <div aria-hidden="true" className="my-4 h-px w-10 bg-[#C9A24B]/70" />
            <p className="font-mono text-[11px] uppercase leading-[1.75] tracking-[0.14em] text-[#14202E]/80">
              {body}
            </p>
            {footnote ? (
              <p className="mt-4 font-mono text-[10px] uppercase leading-[1.6] tracking-[0.14em] text-[#14202E]/55">
                {footnote}
              </p>
            ) : null}
          </SideReveal>

          <div>
            <BracketLink href={ctaHref} tone="dark">
              {ctaLabel}
            </BracketLink>
          </div>
        </div>
      </article>
    </section>
  );
}
