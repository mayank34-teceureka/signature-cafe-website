"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";

export interface ChapterAlternatingProps {
  id: string;
  index: string; // e.g. "01"
  eyebrow: string;
  headline: string;
  body: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
  /** True puts image on the right; false puts image on the left */
  imageRight?: boolean;
  tone?: "cream" | "navy";
}

/**
 * Single responsive chapter component (zero duplicate DOM copies for screen readers!).
 * - Large edge-to-edge photo opening with a clip-path wipe + gentle scroll parallax
 * - One serif headline rising cleanly by line, 2-3 calm lines, one CableLink
 * - Counting indicator `01 / 03`, `02 / 03`, `03 / 03`
 */
export function ChapterAlternating({
  id,
  index,
  eyebrow,
  headline,
  body,
  image,
  imageAlt,
  ctaLabel,
  ctaHref,
  imageRight = false,
  tone = "cream",
}: ChapterAlternatingProps) {
  const ref = useRef<HTMLElement | null>(null);
  const { motionEnabled } = useMotion();
  const [entered, setEntered] = useState(false);
  const [parallax, setParallax] = useState(0);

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
      { threshold: 0.16 },
    );
    io.observe(el);

    if (!motionEnabled) {
      setParallax(0);
      return () => io.disconnect();
    }

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        setParallax(Math.max(-24, Math.min(24, norm * -20)));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [motionEnabled]);

  const isNavy = tone === "navy";
  const bg = isNavy ? "bg-[#061222] text-[#F3EDE2]" : "bg-[#F3EDE2] text-[#14202E]";
  const muted = isNavy ? "text-[#F3EDE2]/72" : "text-[#14202E]/72";
  const rule = isNavy ? "border-[#F3EDE2]/12" : "border-[#14202E]/12";

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`grid w-full grid-cols-1 border-b ${rule} ${bg} md:min-h-[88svh] md:grid-cols-2`}
    >
      {/* Large edge-to-edge photo with clip-path wipe & gentle parallax */}
      <div
        data-cursor="VIEW"
        className={`relative aspect-[4/5] w-full overflow-hidden bg-[#061222] md:aspect-auto md:min-h-full ${
          imageRight ? "md:order-2" : "md:order-1"
        }`}
      >
        <div
          className="absolute inset-0 will-change-[clip-path,transform]"
          style={{
            clipPath: motionEnabled
              ? entered
                ? "inset(0 0 0 0)"
                : "inset(0 0 10% 0)"
              : "none",
            transform: motionEnabled
              ? `translate3d(0, ${parallax.toFixed(1)}px, 0) scale(${entered ? 1.04 : 1.1})`
              : "none",
            transition: motionEnabled
              ? "clip-path 1100ms cubic-bezier(0.16, 1, 0.3, 1), transform 1100ms cubic-bezier(0.16, 1, 0.3, 1)"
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

      {/* Generous breathing text column */}
      <div
        className={`flex flex-col justify-between px-4 py-14 md:px-12 md:py-16 lg:px-16 ${
          imageRight ? "md:order-1" : "md:order-2"
        }`}
      >
        <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em]">
          <span className="text-[#7E97A6]">{eyebrow}</span>
          <span
            aria-hidden="true"
            className="h-px flex-1 origin-left bg-[#E8A54B]/45"
            style={{
              transform: motionEnabled
                ? entered
                  ? "scaleX(1)"
                  : "scaleX(0)"
                : "scaleX(1)",
              transition: "transform 1150ms cubic-bezier(0.16,1,0.3,1) 180ms",
            }}
          />
          <span className="text-[#E8A54B] tabular-nums">{`${index} / 03`}</span>
        </div>

        <div className="my-14 max-w-[440px] space-y-6 md:my-auto">
          <h2
            id={`${id}-heading`}
            className="overflow-hidden font-display text-[clamp(2.3rem,4.2vw,3.6rem)] font-light leading-[1.04] tracking-[-0.02em]"
          >
            <span
              className="block"
              style={{
                opacity: entered ? 1 : 0,
                transform: motionEnabled
                  ? entered
                    ? "translate3d(0,0,0)"
                    : "translate3d(0,28px,0)"
                  : "none",
                transition: "opacity 850ms cubic-bezier(0.16,1,0.3,1), transform 850ms cubic-bezier(0.16,1,0.3,1)",
              }}
            >
              {headline}
            </span>
          </h2>

          <p
            className={`text-[15px] leading-[1.7] md:text-[16px] ${muted}`}
            style={{
              opacity: entered ? 1 : 0,
              transform: motionEnabled
                ? entered
                  ? "translate3d(0,0,0)"
                  : "translate3d(0,18px,0)"
                : "none",
              transition:
                "opacity 850ms cubic-bezier(0.16,1,0.3,1) 120ms, transform 850ms cubic-bezier(0.16,1,0.3,1) 120ms",
            }}
          >
            {body}
          </p>

          <div
            className="pt-2"
            style={{
              opacity: entered ? 1 : 0,
              transition: "opacity 850ms cubic-bezier(0.16,1,0.3,1) 240ms",
            }}
          >
            <CableLink href={ctaHref} tone={isNavy ? "light" : "dark"}>
              {ctaLabel}
            </CableLink>
          </div>
        </div>

        <div aria-hidden="true" className="hidden h-4 md:block" />
      </div>
    </section>
  );
}

export default ChapterAlternating;
