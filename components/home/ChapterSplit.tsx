"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BracketLink } from "@/components/ui/BracketLink";
import { SideReveal } from "@/components/motion/SideReveal";

export interface ChapterChip {
  label: string;
  href: string;
}

export interface ChapterSplitProps {
  indexLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  imageSrc: string;
  imageAlt: string;
  imageCaption?: string;
  footnote?: string;
  mirrored?: boolean;
  tone?: "cream" | "night";
  chips?: ChapterChip[];
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  id?: string;
}

export function ChapterSplit({
  indexLabel,
  eyebrow,
  title,
  body,
  imageSrc,
  imageAlt,
  imageCaption,
  footnote,
  mirrored = false,
  tone = "cream",
  chips,
  ctaLabel,
  ctaHref,
  onCtaClick,
  id,
}: ChapterSplitProps) {
  const imageWrapRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = imageWrapRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isNight = tone === "night";
  const bgClass = isNight ? "bg-[#0B1D33] text-[#F4EBD9]" : "bg-[#F4EBD9] text-[#14202E]";
  const hairlineClass = isNight ? "border-[#F4EBD9]/15" : "border-[#14202E]/15";
  const mutedClass = isNight ? "text-[#F4EBD9]/75" : "text-[#14202E]/75";
  const captionClass = isNight ? "text-[#F4EBD9]/55" : "text-[#14202E]/55";
  const chipClass = isNight
    ? "border-[#F4EBD9]/20 text-[#F4EBD9]/75 hover:border-[#C9A24B] hover:text-[#C9A24B]"
    : "border-[#14202E]/20 text-[#14202E]/75 hover:border-[#C9A24B] hover:text-[#14202E]";
  return (
    <section
      id={id}
      className={`grid w-full grid-cols-1 border-b ${hairlineClass} ${bgClass} md:min-h-[120vh] md:grid-cols-2 lg:min-h-[145vh]`}
    >
      {/* Full-height edge-to-edge square-cornered photography column */}
      <div
        ref={imageWrapRef}
        className={`relative min-h-[68svh] w-full overflow-hidden rounded-none bg-[#061222] md:min-h-full ${
          mirrored ? "md:order-2" : "md:order-1"
        }`}
      >
        <div
          className="relative h-full w-full transition-[clip-path,transform] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{
            clipPath: revealed ? "inset(0 0 0 0)" : "inset(6% 0 0 0)",
            transform: revealed ? "scale(1)" : "scale(1.08)",
          }}
        >
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>

        {imageCaption ? (
          <div className="pointer-events-none absolute bottom-4 left-4 md:bottom-5 md:left-5">
            <span className="bg-[#061222]/75 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4EBD9]/90">
              {imageCaption}
            </span>
          </div>
        ) : null}
      </div>

      {/* Editorial text column — anchored low-left, max 360px, generous calm space above */}
      <div
        className={`flex flex-col justify-between px-4 py-10 md:px-10 md:py-12 lg:px-14 lg:py-14 ${
          mirrored ? "md:order-1" : "md:order-2"
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
            {eyebrow.startsWith("//") ? eyebrow : `// ${eyebrow}`}
          </span>
          <span className={`font-mono text-[11px] uppercase tracking-[0.22em] ${captionClass}`}>
            {indexLabel}
          </span>
        </div>

        <div className="flex flex-col gap-5 md:my-auto max-w-[360px]">
          <SideReveal direction={mirrored ? "right" : "left"} distance={48} className="space-y-5">
            <div aria-hidden="true" className="h-px w-12 bg-[#C9A24B]" />
            <h2 className="font-display text-[clamp(2.25rem,3.8vw,3.3rem)] font-light leading-[1.04] tracking-[-0.015em]">
              {title}
            </h2>
            <p className={`text-[14px] leading-[1.7] ${mutedClass}`}>{body}</p>

            {footnote ? (
              <p className={`font-mono text-[10px] uppercase leading-[1.65] tracking-[0.14em] ${captionClass}`}>
                {footnote}
              </p>
            ) : null}

            {chips && chips.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-2">
                {chips.map((chip) => (
                  <Link
                    key={chip.href}
                    href={chip.href}
                    className={`rounded-none border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${chipClass}`}
                  >
                    {chip.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </SideReveal>
        </div>

        {ctaLabel ? (
          <div className="pt-8 md:pt-0">
            <BracketLink href={ctaHref} onClick={onCtaClick} tone={isNight ? "gold" : "dark"}>
              {ctaLabel}
            </BracketLink>
          </div>
        ) : (
          <div aria-hidden="true" />
        )}
      </div>
    </section>
  );
}
