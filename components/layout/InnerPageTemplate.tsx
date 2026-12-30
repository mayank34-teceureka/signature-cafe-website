"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SideReveal } from "@/components/motion/SideReveal";
import { useMotion } from "@/components/motion/MotionProvider";
import { BracketLink } from "@/components/ui/BracketLink";

export interface InnerSubChapter {
  index: string; // e.g. "001"
  title: string;
  body: string;
}

export interface InnerGalleryPhoto {
  src: string;
  alt: string;
}

export interface InnerPageTemplateProps {
  eyebrow: string; // e.g. "// THE ROOFTOP"
  tagline: string;
  heroImage: string;
  heroAlt: string;
  subChapters: InnerSubChapter[];
  gallery: [InnerGalleryPhoto, InnerGalleryPhoto, InnerGalleryPhoto];
  nextLabel: string;
  nextHref: string;
  nextImage: string;
  nextAlt: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
}

/**
 * Noren Guide §9 — Exact Inner Page Template:
 *  1. Photo hero (~100svh): full-bleed photo, label left ~45% height, tagline right same baseline
 *  2. Numbered sub-chapters: 001 far left, title far right, centred ~450px paragraph in ~85svh cream field
 *  3. 3-column zero-gap portrait gallery band surrounded by muted desaturated blue-grey bands
 *  4. Next Chapter panel: full-bleed image, small label left, bracketed link right
 */
export function InnerPageTemplate({
  eyebrow,
  tagline,
  heroImage,
  heroAlt,
  subChapters,
  gallery,
  nextLabel,
  nextHref,
  nextImage,
  nextAlt,
  primaryCtaLabel,
  primaryCtaHref,
}: InnerPageTemplateProps) {
  const { motionEnabled } = useMotion();
  const [scrollY, setScrollY] = useState(0);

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

  const heroParallax = motionEnabled ? Math.min(80, scrollY * 0.14) : 0;

  return (
    <div className="w-full bg-[#F4EBD9] text-[#14202E]">
      {/* 1. Full-bleed Photo Hero (~100svh) */}
      <section className="relative flex h-[100svh] min-h-[580px] w-full items-center overflow-hidden bg-[#002345] px-4 md:px-5">
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: motionEnabled
              ? `translate3d(0, ${heroParallax.toFixed(1)}px, 0) scale(1.06)`
              : "none",
          }}
        >
          <Image
            src={heroImage}
            alt={heroAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="sig-soft-breath pointer-events-none absolute -bottom-24 right-0 h-[55vh] w-[52vw]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(201,162,75,0.16) 0%, rgba(0,35,69,0) 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,35,69,0.34) 0%, rgba(0,35,69,0.22) 50%, rgba(0,35,69,0.52) 100%)",
          }}
        />
        <div className="relative z-10 flex w-full flex-col gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4EBD9] sm:flex-row sm:items-baseline sm:justify-between md:-mt-[6vh]">
          <SideReveal direction="left" distance={18}>
            <span>{eyebrow}</span>
          </SideReveal>
          <SideReveal direction="right" distance={18} delay={120}>
            <span className="max-w-[360px] sm:text-right">{tagline}</span>
          </SideReveal>
        </div>
      </section>

      {/* 2. Numbered Sub-Chapters (cream fields) */}
      {subChapters.map((sub, idx) => (
        <section
          key={sub.index}
          className="flex min-h-[68svh] w-full flex-col justify-between border-b border-[#14202E]/10 bg-[#F4EBD9] px-4 py-8 md:min-h-[85svh] md:px-5 md:py-10"
        >
          <div className="flex w-full items-baseline justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/75 md:text-[11px]">
            <span>{sub.index}</span>
            <span className="text-right">{sub.title}</span>
          </div>

          <div className="mx-auto my-auto max-w-[450px] py-16 text-left sm:text-center">
            <SideReveal direction={idx % 2 === 0 ? "left" : "right"} distance={22}>
              <p className="font-mono text-[11px] uppercase leading-[1.85] tracking-[0.16em] text-[#14202E]/90 md:text-[12px]">
                {sub.body}
              </p>
            </SideReveal>

            {primaryCtaLabel && primaryCtaHref && idx === subChapters.length - 1 && (
              <div className="mt-12 flex justify-start sm:justify-center">
                <BracketLink href={primaryCtaHref} tone="dark">
                  {primaryCtaLabel}
                </BracketLink>
              </div>
            )}
          </div>

          <div aria-hidden="true" className="h-4" />
        </section>
      ))}

      {/* 3. Desaturated blue-grey band -> 3-column zero-gap portrait gallery -> blue-grey band */}
      <div aria-hidden="true" className="h-16 w-full bg-[#8D99A6] md:h-28" />

      <section
        aria-label="Gallery"
        className="grid w-full grid-cols-1 gap-0 md:grid-cols-3"
      >
        {gallery.map((photo, idx) => (
          <div
            key={photo.src + idx}
            className="relative h-[62svh] w-full overflow-hidden bg-[#002345] md:h-[74svh]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 768px) 100vw, 33.33vw"
              className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
            />
          </div>
        ))}
      </section>

      <div aria-hidden="true" className="h-16 w-full bg-[#8D99A6] md:h-28" />

      {/* 4. Next Chapter full-bleed panel */}
      <section className="relative flex min-h-[78svh] w-full items-center overflow-hidden bg-[#002345] px-4 md:min-h-[90svh] md:px-5">
        <Image
          src={nextImage}
          alt={nextAlt}
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#002345]/45"
        />
        <div className="relative z-10 flex w-full flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4EBD9]/85">
            {nextLabel}
          </span>
          <BracketLink href={nextHref} tone="light">
            Explore
          </BracketLink>
        </div>
      </section>
    </div>
  );
}
