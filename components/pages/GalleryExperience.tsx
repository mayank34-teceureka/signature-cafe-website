"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { CableLink } from "@/components/ui/CableLink";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

type FilterCategory = "All" | "Rooftop" | "Interiors" | "Kitchen" | "After Dark";

interface ArchivePhoto {
  id: string;
  title: string;
  meta: string;
  category: Exclude<FilterCategory, "All">;
  src: string;
  alt: string;
  ratio: "16/9" | "4/3" | "3/4";
}

const ARCHIVE: readonly ArchivePhoto[] = [
  {
    id: "bridge-twilight",
    title: "The Bridge at Twilight",
    meta: "Rooftop · 16:9",
    category: "After Dark",
    src: "/images/gallery-bridge-twilight.jpg",
    alt: "Twilight view under dark timber pergola looking across the Yamuna to the lit Signature Bridge",
    ratio: "16/9",
  },
  {
    id: "rooftop-golden",
    title: "Golden Hour Pergola",
    meta: "Terrace rail",
    category: "Rooftop",
    src: "/images/chapter-rooftop.png",
    alt: "Open rooftop terrace with wood pergola and cane seating facing the Signature Bridge at sunset",
    ratio: "3/4",
  },
  {
    id: "morning-rail",
    title: "First Espresso",
    meta: "08:00 AM · Terrace",
    category: "Rooftop",
    src: "/images/rooftop-morning-rail.jpg",
    alt: "Two ceramic espresso cups on cream marble beside the terrace railing overlooking the Yamuna",
    ratio: "4/3",
  },
  {
    id: "blue-booths",
    title: "Blue Velvet Booths",
    meta: "Indoor lounge",
    category: "Interiors",
    src: "/images/gallery-blue-booths.png",
    alt: "Deep blue velvet banquette booths and cream marble tables inside Signature Cafe Delhi",
    ratio: "4/3",
  },
  {
    id: "steam-momos",
    title: "From the Steamer",
    meta: "Handmade daily",
    category: "Kitchen",
    src: "/images/kitchen-steam-momos.jpg",
    alt: "Warm steam rising from bamboo steamer of pleated momos beside red sesame chili chutney",
    ratio: "3/4",
  },
  {
    id: "kitchen-spread",
    title: "One Marble Table",
    meta: "Shared plates",
    category: "Kitchen",
    src: "/images/chapter-kitchen.png",
    alt: "Overhead spread of kothey momos, sushi, butter tea, pizza, and cold coffee on cream marble",
    ratio: "3/4",
  },
  {
    id: "green-wall",
    title: "The Green Wall",
    meta: "Botanical corner",
    category: "Interiors",
    src: "/images/gallery-green-wall.png",
    alt: "Indoor green botanical feature wall beside warm cafe tables",
    ratio: "4/3",
  },
  {
    id: "gold-light",
    title: "Golden Pendant Light",
    meta: "Afternoon glow",
    category: "Interiors",
    src: "/images/gallery-gold-light.png",
    alt: "Warm golden pendant lamps glowing across Signature Cafe Delhi seating",
    ratio: "4/3",
  },
  {
    id: "tonight-lounge",
    title: "Blue Booths After Dusk",
    meta: "Evening room",
    category: "After Dark",
    src: "/images/chapter-tonight.png",
    alt: "Evening lounge with deep blue booths, dark wood slats, and warm hanging lights",
    ratio: "3/4",
  },
  {
    id: "night-table",
    title: "Lantern & Steel Arch",
    meta: "After dark",
    category: "After Dark",
    src: "/images/conversion-night.png",
    alt: "Night rooftop table lit by a brass lantern facing the illuminated Signature Bridge",
    ratio: "16/9",
  },
];

const FILTERS: readonly FilterCategory[] = ["All", "Rooftop", "Interiors", "Kitchen", "After Dark"];

export function GalleryExperience() {
  const { motionEnabled } = useMotion();
  const { openReserve } = useReserve();
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState<FilterCategory>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 60);
    return () => window.clearTimeout(t);
  }, []);

  const visible =
    filter === "All" ? ARCHIVE : ARCHIVE.filter((item) => item.category === filter);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const nextPhoto = useCallback(
    () => setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length)),
    [visible.length],
  );
  const prevPhoto = useCallback(
    () => setLightboxIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length)),
    [visible.length],
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") nextPhoto();
      else if (e.key === "ArrowLeft") prevPhoto();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, closeLightbox, nextPhoto, prevPhoto]);

  useScrollFrame((vh, isMobile) => {
    if (!motionEnabled || !heroBgRef.current) return;
    const rect = heroBgRef.current.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const p = clamp01(-rect.top / Math.max(1, vh));
    heroBgRef.current.style.transform = `scale(${(1.02 + p * (isMobile ? 0.06 : 0.1)).toFixed(4)})`;
  }, motionEnabled);

  const activePhoto = lightboxIdx !== null ? visible[lightboxIdx] : null;

  return (
    <div className="w-full overflow-x-clip bg-[#061222] text-[#F3EDE2]">
      {/* 1. Hero with wide scroll-scaling twilight anchor */}
      <section className="relative flex min-h-[78svh] w-full items-end overflow-hidden bg-[#061222] px-4 pb-12 pt-28 md:min-h-[84svh] md:px-6 md:pb-16">
        <div ref={heroBgRef} className="absolute inset-0 will-change-transform">
          <Image
            src="/images/gallery-bridge-twilight.jpg"
            alt="Twilight view from Signature Cafe Delhi rooftop overlooking the Yamuna River and Signature Bridge"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,18,34,0.45) 0%, rgba(6,18,34,0.22) 45%, rgba(6,18,34,0.88) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#E8A54B]">
              Gallery · {ARCHIVE.length} Frames
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.8rem,6.6vw,5.6rem)] font-light leading-[0.96] tracking-[-0.02em]">
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    transform: entered || !motionEnabled ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
                    transition: "transform 850ms cubic-bezier(0.16,1,0.3,1)",
                  }}
                >
                  Inside &amp; <em className="italic text-[#E8A54B]">overhead.</em>
                </span>
              </span>
            </h1>
          </div>

          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="OPEN"
            className="inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] text-[#E8A54B] hover:opacity-75"
          >
            ( {SITE.instagramHandle} )
          </a>
        </div>
      </section>

      {/* 2. Interactive Filter Bar + Elastic Photo-Pop Ratio-Matched Grid */}
      <section className="w-full bg-[#F3EDE2] px-4 py-14 text-[#14202E] md:px-6 md:py-20">
        <div className="mx-auto max-w-[1400px]">
          <div
            role="tablist"
            aria-label="Filter gallery by space"
            className="no-scrollbar mb-12 flex justify-between gap-3 overflow-x-auto border-b border-[#14202E]/14 sm:justify-start sm:gap-8 md:gap-10"
          >
            {FILTERS.map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(f);
                    setLightboxIdx(null);
                  }}
                  className={`relative min-h-[48px] shrink-0 cursor-pointer whitespace-nowrap text-[10.5px] uppercase tracking-[0.12em] transition-colors sm:text-[12px] sm:tracking-[0.18em] ${
                    active ? "font-medium text-[#14202E]" : "text-[#5B7482] hover:text-[#14202E]"
                  }`}
                >
                  {f}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-[#E8A54B] transition-transform duration-300"
                    style={{ transform: active ? "scaleX(1)" : "scaleX(0)" }}
                  />
                </button>
              );
            })}
          </div>

          {/* Ratio-matched responsive columns */}
          <div
            key={filter}
            className="columns-1 gap-8 space-y-8 sm:columns-2 lg:columns-3"
          >
            {visible.map((photo, idx) => {
              const aspectClass =
                photo.ratio === "3/4"
                  ? "aspect-[3/4]"
                  : photo.ratio === "16/9"
                    ? "aspect-[16/9]"
                    : "aspect-[4/3]";
              return (
                <figure
                  key={photo.id}
                  data-cursor="VIEW"
                  onClick={() => setLightboxIdx(idx)}
                  className="break-inside-avoid cursor-pointer group"
                  style={{
                    animation: motionEnabled
                      ? `sigPlatePopIn 720ms cubic-bezier(0.34,1.56,0.64,1) ${Math.min(idx * 65, 360)}ms both`
                      : "none",
                  }}
                >
                  <div className={`relative w-full overflow-hidden bg-[#061222] ${aspectClass}`}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <figcaption className="mt-2.5 flex justify-between gap-4 text-[10px] uppercase tracking-[0.18em] text-[#5B7482]">
                    <span className="text-[#14202E]">{photo.title}</span>
                    <span>{photo.meta}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="mt-20 flex flex-col justify-between gap-8 border-t border-[#14202E]/14 pt-12 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#8F570A]">
                Come see it in person
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.2rem,4vw,3.2rem)] font-light">
                Open daily, {SITE.hours.display}.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-8">
              <CableLink href="/menu" tone="dark">
                See the Menu
              </CableLink>
              <CableLink tone="dark" onClick={() => openReserve("gallery_footer")}>
                Reserve a Table
              </CableLink>
              <Link
                href="/visit"
                className="inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] text-[#14202E] hover:text-[#8F570A]"
              >
                ( Visit )
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Full-Screen Lightbox */}
      {activePhoto && lightboxIdx !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061222]/96 px-4 py-12 backdrop-blur-md"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 z-20 flex h-11 w-11 cursor-pointer items-center justify-center border border-[#F3EDE2]/22 text-[#F3EDE2] hover:border-[#E8A54B] hover:text-[#E8A54B]"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prevPhoto();
            }}
            aria-label="Previous photo"
            className="mr-3 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#F3EDE2]/20 text-[#F3EDE2] hover:border-[#E8A54B] hover:text-[#E8A54B] md:mr-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[82svh] w-full max-w-[1000px] flex-col items-center"
          >
            <div className="relative h-[66svh] w-full overflow-hidden bg-[#081629]">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="100vw"
                className="object-contain object-center"
              />
            </div>
            <div className="mt-4 flex w-full items-baseline justify-between gap-4 text-[11px] uppercase tracking-[0.2em]">
              <span className="text-[#F3EDE2]">{activePhoto.title}</span>
              <span className="text-[#E8A54B] tabular-nums">
                {String(lightboxIdx + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              nextPhoto();
            }}
            aria-label="Next photo"
            className="ml-3 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-[#F3EDE2]/20 text-[#F3EDE2] hover:border-[#E8A54B] hover:text-[#E8A54B] md:ml-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
