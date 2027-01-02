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
  index: string;
  eyebrow: string;
  headline: string;
  body: string;
  image: string;
  imageAlt: string;
  imageRatio?: RatioClass;
  secondaryImage?: string;
  secondaryAlt?: string;
  secondaryRatio?: RatioClass;
  secondaryCaption?: string;
  ctaLabel: string;
  ctaHref: string;
  imageRight?: boolean;
  tone?: "cream" | "navy";
}

/**
 * Noren-style Asymmetric Editorial Chapter with elastic photo-popping entrance:
 * - Primary AND secondary photos spring-pop smoothly on scroll (`cubic-bezier(0.34, 1.56, 0.64, 1)`),
 *   staggered so the pair feels tactile and alive on BOTH desktop and phone.
 * - Opposing direct-DOM vertical scroll parallax stays active at 60fps.
 * - Exact aspect ratios (`3:4`, `4:3`, `16:9`) prevent any stretching or awkward crops.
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
  const primaryPopRef = useRef<HTMLDivElement | null>(null);
  const primaryParallaxRef = useRef<HTMLDivElement | null>(null);
  const secondaryPopRef = useRef<HTMLElement | null>(null);
  const secondaryParallaxRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useMotion();
  const [entered, setEntered] = useState(false);
  const [secondaryEntered, setSecondaryEntered] = useState(false);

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

  useEffect(() => {
    const sec = secondaryPopRef.current;
    if (!sec) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSecondaryEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useScrollFrame((vh, isMobile) => {
    const el = ref.current;
    if (!el || !motionEnabled) return;
    const rect = el.getBoundingClientRect();
    const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
    const primaryAmp = isMobile ? 12 : 22;
    const secondaryAmp = isMobile ? 16 : 30;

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
      className={`relative w-full overflow-x-clip border-b ${rule} ${bg} px-4 py-16 md:px-6 md:py-28`}
    >
      <div className="mx-auto max-w-[1400px]">
        {/* Top editorial hairline row */}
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
          <span className={isNavy ? "text-[#E8A54B] tabular-nums" : "text-[#8F570A] tabular-nums"}>
            {`${index} / 03`}
          </span>
        </div>

        {/* Asymmetric 12-column editorial spread */}
        <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 md:gap-12">
          {/* Primary photo with elastic spring-pop reveal */}
          <div
            ref={primaryPopRef}
            data-cursor="VIEW"
            className={`relative w-full md:col-span-6 lg:col-span-6 ${
              imageRight ? "md:order-2" : "md:order-1"
            }`}
            style={{
              opacity: entered || !motionEnabled ? 1 : 0,
              transform: motionEnabled
                ? entered
                  ? "translate3d(0, 0, 0) scale(1)"
                  : "translate3d(0, 34px, 0) scale(0.86)"
                : "none",
              transition: motionEnabled
                ? "opacity 680ms cubic-bezier(0.16,1,0.3,1), transform 820ms cubic-bezier(0.34,1.56,0.64,1)"
                : "none",
              willChange: "transform, opacity",
            }}
          >
            <div className={`relative w-full overflow-hidden bg-[#061222] ${RATIO_CLASS[imageRatio]}`}>
              <div
                ref={primaryParallaxRef}
                className="absolute inset-0 will-change-transform"
                style={{
                  transform: motionEnabled ? "translate3d(0,0,0) scale(1.06)" : "none",
                }}
              >
                <Image
                  src={image}
                  alt={imageAlt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>

          {/* Copy column + secondary photo with staggered elastic spring-pop */}
          <div
            className={`flex flex-col justify-between gap-10 md:col-span-6 lg:col-span-6 md:gap-12 ${
              imageRight ? "md:order-1 md:pr-6" : "md:order-2 md:pl-6"
            }`}
          >
            <div className="max-w-[460px] space-y-5 md:pt-4">
              <h2
                id={`${id}-heading`}
                className="overflow-hidden font-display text-[clamp(2.35rem,4.5vw,3.9rem)] font-light leading-[1.02] tracking-[-0.02em]"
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
                      "opacity 700ms cubic-bezier(0.16,1,0.3,1), transform 700ms cubic-bezier(0.16,1,0.3,1)",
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
                    "opacity 700ms cubic-bezier(0.16,1,0.3,1) 110ms, transform 700ms cubic-bezier(0.16,1,0.3,1) 110ms",
                }}
              >
                {body}
              </p>

              <div
                className="pt-1"
                style={{
                  opacity: entered || !motionEnabled ? 1 : 0,
                  transition: "opacity 650ms cubic-bezier(0.16,1,0.3,1) 200ms",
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

            {secondaryImage ? (
              <figure
                ref={secondaryPopRef}
                className={`relative ml-auto w-full ${
                  secondaryRatio === "3/4"
                    ? "max-w-[340px] sm:w-[76%]"
                    : secondaryRatio === "16/9"
                      ? "w-full"
                      : "max-w-[480px] sm:w-[88%]"
                } ${imageRight ? "md:ml-0 md:mr-auto" : "md:ml-auto"}`}
                style={{
                  opacity: secondaryEntered || !motionEnabled ? 1 : 0,
                  transform: motionEnabled
                    ? secondaryEntered
                      ? "translate3d(0, 0, 0) scale(1) rotate(0deg)"
                      : `translate3d(0, 38px, 0) scale(0.84) rotate(${imageRight ? -1.8 : 1.8}deg)`
                    : "none",
                  transition: motionEnabled
                    ? "opacity 680ms cubic-bezier(0.16,1,0.3,1) 120ms, transform 860ms cubic-bezier(0.34,1.56,0.64,1) 120ms"
                    : "none",
                  willChange: "transform, opacity",
                }}
              >
                <div
                  data-cursor="VIEW"
                  className={`relative w-full overflow-hidden bg-[#061222] ${RATIO_CLASS[secondaryRatio]}`}
                >
                  <div
                    ref={secondaryParallaxRef}
                    className="absolute inset-0 will-change-transform"
                    style={{
                      transform: motionEnabled ? "translate3d(0,0,0) scale(1.04)" : "none",
                    }}
                  >
                    <Image
                      src={secondaryImage}
                      alt={secondaryAlt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 90vw, 34vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04]"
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
