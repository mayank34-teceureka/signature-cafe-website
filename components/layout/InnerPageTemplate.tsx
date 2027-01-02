"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SideReveal } from "@/components/motion/SideReveal";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

export interface InnerSubChapter {
  index: string;
  title: string;
  body: string;
}

export interface InnerGalleryPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface InnerPageTemplateProps {
  eyebrow: string;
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
 * Upgraded Inner Page Template (unified Night Navy `#061222`, Warm Cream `#F3EDE2`,
 * Lantern Amber `#E8A54B` palette + 60fps direct-DOM scroll parallax & elastic photo-pop).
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
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const nextBgRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLElement | null>(null);
  const [galleryPopped, setGalleryPopped] = useState(false);

  useEffect(() => {
    const el = galleryRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setGalleryPopped(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useScrollFrame((vh, isMobile) => {
    if (!motionEnabled) return;
    const y = window.scrollY || 0;
    if (heroBgRef.current) {
      const py = Math.min(isMobile ? 42 : 76, y * (isMobile ? 0.08 : 0.14));
      heroBgRef.current.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0) scale(1.06)`;
    }
    if (nextBgRef.current) {
      const rect = nextBgRef.current.getBoundingClientRect();
      const p = clamp01((vh - rect.top) / (vh + rect.height));
      nextBgRef.current.style.transform = `scale(${(1 + p * 0.09).toFixed(4)})`;
    }
  }, motionEnabled);

  return (
    <div className="w-full overflow-x-clip bg-[#F3EDE2] text-[#14202E]">
      {/* 1. Full-bleed Photo Hero */}
      <section className="relative flex h-[96svh] min-h-[560px] w-full items-center overflow-hidden bg-[#061222] px-4 md:px-6">
        <div ref={heroBgRef} className="absolute inset-0 will-change-transform">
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
          className="sig-lantern-breath pointer-events-none absolute -bottom-24 right-0 h-[55vh] w-[52vw]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(232,165,75,0.16) 0%, rgba(6,18,34,0) 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,18,34,0.42) 0%, rgba(6,18,34,0.22) 50%, rgba(6,18,34,0.68) 100%)",
          }}
        />
        <div className="relative z-10 flex w-full flex-col gap-5 text-[#F3EDE2] sm:flex-row sm:items-end sm:justify-between">
          <SideReveal direction="left" distance={18}>
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#E8A54B]">
                {eyebrow.replace(/^\/\/\s*/, "")}
              </p>
              <h1 className="mt-3 max-w-[14ch] font-display text-[clamp(2.8rem,6.4vw,5.4rem)] font-light leading-[0.98] tracking-[-0.02em]">
                {tagline}
              </h1>
            </div>
          </SideReveal>
          {primaryCtaLabel && primaryCtaHref ? (
            <SideReveal direction="right" distance={18} delay={120}>
              <CableLink href={primaryCtaHref} tone="amber">
                {primaryCtaLabel}
              </CableLink>
            </SideReveal>
          ) : null}
        </div>
      </section>

      {/* 2. Numbered Sub-Chapters */}
      {subChapters.map((sub, idx) => (
        <section
          key={sub.index}
          className="flex min-h-[60svh] w-full flex-col justify-between border-b border-[#14202E]/12 bg-[#F3EDE2] px-4 py-12 md:min-h-[72svh] md:px-6 md:py-16"
        >
          <div className="flex w-full items-center gap-4 text-[11px] uppercase tracking-[0.22em]">
            <span className="text-[#8F570A] tabular-nums">{sub.index}</span>
            <span aria-hidden="true" className="h-px flex-1 bg-[#14202E]/12" />
            <span className="text-right text-[#5B7482]">{sub.title}</span>
          </div>

          <div className="mx-auto my-auto max-w-[560px] py-12 text-left sm:text-center">
            <SideReveal direction={idx % 2 === 0 ? "left" : "right"} distance={24}>
              <p className="font-display text-[clamp(1.65rem,3vw,2.35rem)] font-light leading-[1.35] text-[#14202E]">
                {sub.body}
              </p>
            </SideReveal>

            {primaryCtaLabel && primaryCtaHref && idx === subChapters.length - 1 && (
              <div className="mt-10 flex justify-start sm:justify-center">
                <CableLink href={primaryCtaHref} tone="dark">
                  {primaryCtaLabel}
                </CableLink>
              </div>
            )}
          </div>

          <div aria-hidden="true" className="h-2" />
        </section>
      ))}

      {/* 3. Elastic photo-pop 3-column gallery */}
      <section
        ref={galleryRef}
        aria-label="Gallery"
        className="w-full bg-[#061222] px-4 py-16 md:px-6 md:py-24"
      >
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {gallery.map((photo, idx) => (
            <figure
              key={photo.src + idx}
              data-cursor="VIEW"
              style={{
                opacity: galleryPopped || !motionEnabled ? 1 : 0,
                transform: motionEnabled
                  ? galleryPopped
                    ? "translate3d(0,0,0) scale(1)"
                    : "translate3d(0,34px,0) scale(0.86)"
                  : "none",
                transition: `opacity 680ms cubic-bezier(0.16,1,0.3,1) ${idx * 100}ms, transform 840ms cubic-bezier(0.34,1.56,0.64,1) ${idx * 100}ms`,
              }}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#081629]">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04]"
                />
              </div>
              {photo.caption ? (
                <figcaption className="mt-2.5 text-[10px] uppercase tracking-[0.2em] text-[#7E97A6]">
                  {photo.caption}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </section>

      {/* 4. Next Chapter full-bleed banner */}
      <section className="relative flex min-h-[72svh] w-full items-center overflow-hidden bg-[#061222] px-4 md:min-h-[84svh] md:px-6">
        <div ref={nextBgRef} className="absolute inset-0 will-change-transform">
          <Image
            src={nextImage}
            alt={nextAlt}
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#061222]/52" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#F3EDE2]/85">
            {nextLabel.replace(/^\/\/\s*/, "")}
          </span>
          <Link
            href={nextHref}
            data-cursor="OPEN"
            className="inline-flex min-h-[44px] items-center text-[13px] uppercase tracking-[0.22em] text-[#E8A54B] transition-opacity hover:opacity-75"
          >
            ( Explore )
          </Link>
        </div>
      </section>
    </div>
  );
}
