"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotion } from "@/components/motion/MotionProvider";
import { useScrollFrame } from "@/lib/useScrollProgress";

type RatioClass = "3/4" | "4/3" | "16/9" | "1/1";

const RATIO_CLASS: Record<RatioClass, string> = {
  "3/4": "aspect-[3/4]",
  "4/3": "aspect-[4/3]",
  "16/9": "aspect-[16/9]",
  "1/1": "aspect-square",
};

export interface ChapterAlternatingProps {
  id: string;
  index: string; // e.g. "01"
  eyebrow: string;
  headline: string;
  body: string;
  image: string;
  imageAlt: string;
  imageRatio?: RatioClass;
  /** Optional second ratio-matched photo for Noren-style asymmetric editorial pairing */
  secondaryImage?: string;
  secondaryAlt?: string;
  secondaryRatio?: RatioClass;
  secondaryCaption?: string;
  ctaLabel: string;
  ctaHref: string;
  /** True puts primary image on the right; false puts primary image on the left */
  imageRight?: boolean;
  tone?: "cream" | "navy";
}

/**
 * Noren-style Asymmetric Editorial Chapter:
 * - Paired ratio-matched photography (zero stretching or harsh cropping!).
 * - Opposing vertical scroll parallax on primary vs secondary image (direct-DOM rAF).
 * - Calm tracked corner index (`01 / 03`) + loose uppercase `( ... )` link style.
 * - Mobile uses clean GPU-only `transform` + `opacity` reveals.
 */
export function ChapterAlternating({
  id,
  index,
  eyebrow,
  headline,
  body,
  image,
  imageAlt,
  imageRatio = "3/4",
  secondaryImage,
  secondaryAlt = "",
  secondaryRatio = "4/3",
  secondaryCaption,
  ctaLabel,
  ctaHref,
  imageRight = false,
  tone = "cream",
}: ChapterAlternatingProps) {
  const ref = useRef<HTMLElement | null>(null);
  const primaryParallaxRef = useRef<HTMLDivElement | null>(null);
  const secondaryParallaxRef = useRef<HTMLDivElement | null>(null);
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
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useScrollFrame((vh, isMobile) => {
    const el = ref.current;
    if (!el || !motionEnabled) return;
    const rect = el.getBoundingClientRect();
    const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
    const primaryAmp = isMobile ? 10 : 22;
    const secondaryAmp = isMobile ? 14 : 30;

    if (primaryParallaxRef.current) {
      const py = Math.max(-primaryAmp, Math.min(primaryAmp, norm * -primaryAmp));
      primaryParallaxRef.current.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0) scale(1.06)`;
    }
    if (secondaryParallaxRef.current) {
      const sy = Math.max(-secondaryAmp, Math.min(secondaryAmp, norm * secondaryAmp));
      secondaryParallaxRef.current.style.transform = `translate3d(0, ${sy.toFixed(1)}px, 0) scale(1.04)`;
    }
  }, motionEnabled);

  const isNavy = tone === "navy";
  const bg = isNavy ? "bg-[#061222] text-[#F3EDE2]" : "bg-[#F3EDE2] text-[#14202E]";
  const muted = isNavy ? "text-[#F3EDE2]/72" : "text-[#14202E]/74";
  const eyebrowColor = isNavy ? "text-[#7E97A6]" : "text-[#5B7482]";
  const rule = isNavy ? "border-[#F3EDE2]/12" : "border-[#14202E]/12";
  const linkColor = isNavy
    ? "text-[#F3EDE2] hover:text-[#E8A54B]"
    : "text-[#14202E] hover:text-[#B57419]";

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`relative w-full border-b ${rule} ${bg} px-4 py-16 md:px-6 md:py-28`}
    >
      <div className="mx-auto max-w-[1400px]">
        {/* Top editorial hairline row matching Noren Senigallia */}
        <div className="mb-10 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.22em] md:mb-14">
          <span className={eyebrowColor}>{eyebrow}</span>
          <span
            aria-hidden="true"
            className="h-px flex-1 origin-left bg-[#E8A54B]/55"
            style={{
              transform: motionEnabled
                ? entered
                  ? "scaleX(1)"
                  : "scaleX(0)"
                : "scaleX(1)",
              transition: "transform 1100ms cubic-bezier(0.16,1,0.3,1) 120ms",
            }}
          />
          <span className={isNavy ? "text-[#E8A54B] tabular-nums" : "text-[#B57419] tabular-nums"}>
            {`${index} / 03`}
          </span>
        </div>

        {/* Asymmetric 12-column editorial spread */}
        <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 md:gap-12">
          {/* Primary exact-ratio photo (7 cols desktop) */}
          <div
            data-cursor="VIEW"
            className={`relative w-full overflow-hidden bg-[#061222] md:col-span-6 lg:col-span-6 ${
              imageRight ? "md:order-2" : "md:order-1"
            }`}
          >
            <div className={`relative w-full overflow-hidden ${RATIO_CLASS[imageRatio]}`}>
              <div
                ref={primaryParallaxRef}
                className="absolute inset-0 will-change-transform"
                style={{
                  opacity: entered || !motionEnabled ? 1 : 0.72,
                  clipPath: motionEnabled
                    ? entered
                      ? "inset(0 0 0 0)"
                      : "inset(0 0 8% 0)"
                    : "none",
                  transform: motionEnabled ? "translate3d(0,0,0) scale(1.06)" : "none",
                  transition: motionEnabled
                    ? "opacity 850ms cubic-bezier(0.16,1,0.3,1), clip-path 1050ms cubic-bezier(0.16,1,0.3,1)"
                    : "none",
                }}
              >
                <Image
                  src={image}
                  alt={imageAlt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Editorial copy column + secondary ratio-matched paired photo (6 cols desktop) */}
          <div
            className={`flex flex-col justify-between gap-12 md:col-span-6 lg:col-span-6 ${
              imageRight ? "md:order-1 md:pr-6" : "md:order-2 md:pl-6"
            }`}
          >
            <div className="max-w-[460px] space-y-5 md:pt-4">
              <h2
                id={`${id}-heading`}
                className="overflow-hidden font-display text-[clamp(2.4rem,4.5vw,3.9rem)] font-light leading-[1.02] tracking-[-0.02em]"
              >
                <span
                  className="block"
                  style={{
                    opacity: entered || !motionEnabled ? 1 : 0,
                    transform: motionEnabled
                      ? entered
                        ? "translate3d(0,0,0)"
                        : "translate3d(0,26px,0)"
                      : "none",
                    transition:
                      "opacity 750ms cubic-bezier(0.16,1,0.3,1), transform 750ms cubic-bezier(0.16,1,0.3,1)",
                  }}
                >
                  {headline}
                </span>
              </h2>

              <p
                className={`text-[15px] leading-[1.72] md:text-[16px] ${muted}`}
                style={{
                  opacity: entered || !motionEnabled ? 1 : 0,
                  transform: motionEnabled
                    ? entered
                      ? "translate3d(0,0,0)"
                      : "translate3d(0,18px,0)"
                    : "none",
                  transition:
                    "opacity 750ms cubic-bezier(0.16,1,0.3,1) 120ms, transform 750ms cubic-bezier(0.16,1,0.3,1) 120ms",
                }}
              >
                {body}
              </p>

              <div
                className="pt-2"
                style={{
                  opacity: entered || !motionEnabled ? 1 : 0,
                  transition: "opacity 700ms cubic-bezier(0.16,1,0.3,1) 220ms",
                }}
              >
                <Link
                  href={ctaHref}
                  data-cursor="OPEN"
                  className={`inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] transition-colors ${linkColor}`}
                >
                  ( {ctaLabel} )
                </Link>
              </div>
            </div>

            {/* Optional secondary ratio-matched photo drifting with opposing parallax */}
            {secondaryImage ? (
              <figure
                className={`relative ml-auto w-full ${
                  secondaryRatio === "3/4"
                    ? "max-w-[340px] sm:w-[76%]"
                    : secondaryRatio === "16/9"
                      ? "w-full"
                      : "max-w-[480px] sm:w-[88%]"
                } ${imageRight ? "md:ml-0 md:mr-auto" : "md:ml-auto"}`}
              >
                <div
                  data-cursor="VIEW"
                  className={`relative w-full overflow-hidden bg-[#061222] ${RATIO_CLASS[secondaryRatio]}`}
                >
                  <div
                    ref={secondaryParallaxRef}
                    className="absolute inset-0 will-change-transform"
                    style={{
                      opacity: entered || !motionEnabled ? 1 : 0.72,
                      transform: motionEnabled ? "translate3d(0,0,0) scale(1.04)" : "none",
                      transition: "opacity 850ms cubic-bezier(0.16,1,0.3,1) 180ms",
                    }}
                  >
                    <Image
                      src={secondaryImage}
                      alt={secondaryAlt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 90vw, 34vw"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                {secondaryCaption ? (
                  <figcaption
                    className={`mt-3 text-[10px] uppercase tracking-[0.2em] ${eyebrowColor}`}
                  >
                    {secondaryCaption}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ChapterAlternating;
