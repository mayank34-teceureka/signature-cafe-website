"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  FEATURED_GALLERY_ITEMS,
  SITE,
  type GalleryItem,
} from "@/content/site";
import { trackEvent } from "@/lib/analytics";
import { Reveal } from "@/components/motion/Reveal";
import { BracketLink } from "@/components/ui/BracketLink";

export interface InsideCafeSectionProps {
  items?: readonly GalleryItem[];
  eyebrow?: string;
  heading?: string;
  showFullGalleryLink?: boolean;
  tone?: "night" | "cream";
  id?: string;
}

export function InsideCafeSection({
  items = FEATURED_GALLERY_ITEMS,
  eyebrow = "// INSIDE THE CAFE",
  heading = "Three corners worth lingering in.",
  showFullGalleryLink = true,
  tone = "night",
  id = "inside-the-cafe",
}: InsideCafeSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;
  const isNight = tone === "night";

  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length,
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIndex, items.length]);

  const bgClass = isNight ? "bg-[#0B1D33] text-[#F4EBD9]" : "bg-[#F4EBD9] text-[#14202E]";
  const borderClass = isNight ? "border-[#F4EBD9]/15" : "border-[#14202E]/15";
  const captionClass = isNight ? "text-[#F4EBD9]/75" : "text-[#14202E]/75";
  const mutedClass = isNight ? "text-[#F4EBD9]/45" : "text-[#14202E]/45";
  const linkClass = isNight
    ? "text-[#F4EBD9] hover:text-[#C9A24B]"
    : "text-[#14202E] hover:text-[#C9A24B] [&>span[aria-hidden]]:text-[#14202E]/45";

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`w-full border-t ${borderClass} ${bgClass} px-4 py-24 md:px-5 md:py-32`}
    >
      <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[520px] space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
            {eyebrow}
          </p>
          <h2
            id={`${id}-heading`}
            className="font-display text-[clamp(2.3rem,4vw,3.4rem)] font-light leading-[1.04] tracking-[-0.015em]"
          >
            {heading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          {showFullGalleryLink ? (
            <BracketLink href="/gallery" className={linkClass}>
              Open Gallery
            </BracketLink>
          ) : null}
          <BracketLink
            href={SITE.instagramUrl}
            external
            className="text-[#C9A24B] hover:text-[#F4EBD9]"
            onClick={() => trackEvent("instagram_click", { source: id })}
          >
            {SITE.instagramHandle}
          </BracketLink>
        </div>
      </div>

      {/* Asymmetric editorial layout mirroring Noren gallery cadence */}
      <div className="grid grid-cols-1 gap-x-5 gap-y-12 md:grid-cols-12 md:items-start">
        {items.map((item, idx) => {
          const layoutClass =
            idx % 6 === 0
              ? "md:col-span-5"
              : idx % 6 === 1
                ? "md:col-span-4 md:mt-20"
                : idx % 6 === 2
                  ? "md:col-span-3 md:mt-6"
                  : idx % 6 === 3
                    ? "md:col-span-6"
                    : idx % 6 === 4
                      ? "md:col-span-6 md:mt-16"
                      : "md:col-span-8 md:col-start-3";

          const aspectClass =
            item.aspect === "landscape"
              ? "aspect-[16/10]"
              : item.aspect === "square"
                ? "aspect-square"
                : "aspect-[3/4]";

          return (
            <Reveal key={item.id} delay={(idx % 3) * 0.06} className={layoutClass}>
              <figure className="group">
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Open ${item.caption} photo in lightbox`}
                  className={`relative block w-full overflow-hidden rounded-none bg-[#061222] text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${aspectClass}`}
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 45vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </button>
                <figcaption
                  className={`mt-3 flex items-center justify-between gap-4 border-t ${borderClass} pt-2.5`}
                >
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.22em] ${captionClass}`}
                  >
                    {item.caption}
                  </span>
                  <span className={`font-mono text-[10px] tracking-[0.18em] ${mutedClass}`}>
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          );
        })}
      </div>

      {/* Square-cornered keyboard-accessible Lightbox */}
      {activeItem !== null && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption}
          className="fixed inset-0 z-[95] flex flex-col justify-between bg-[#061222]/96 px-4 py-5 text-[#F4EBD9] md:px-6 md:py-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveIndex(null);
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
                {activeItem.caption}
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#F4EBD9]/50">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="flex h-10 w-10 items-center justify-center rounded-none border border-[#F4EBD9]/25 text-[#F4EBD9] transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="relative mx-auto my-6 flex h-[70vh] w-full max-w-[1200px] items-center justify-center">
            <Image
              src={activeItem.image}
              alt={activeItem.imageAlt}
              fill
              sizes="95vw"
              className="object-contain"
              priority
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#F4EBD9]/15 pt-4">
            <p className="max-w-[520px] text-[13px] text-[#F4EBD9]/75">{activeItem.imageAlt}</p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === null ? null : (prev - 1 + items.length) % items.length,
                  )
                }
                aria-label="Previous image"
                className="flex h-10 w-10 items-center justify-center rounded-none border border-[#F4EBD9]/25 text-[#F4EBD9] transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length))
                }
                aria-label="Next image"
                className="flex h-10 w-10 items-center justify-center rounded-none border border-[#F4EBD9]/25 text-[#F4EBD9] transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
