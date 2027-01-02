"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotion } from "@/components/motion/MotionProvider";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

interface GalleryFrame {
  id: string;
  caption: string;
  meta: string;
  image: string;
  alt: string;
  ratio: "16/9" | "4/3" | "3/4";
}

const GALLERY_WIDE: GalleryFrame = {
  id: "bridge-twilight",
  caption: "The Bridge at Twilight",
  meta: "16:9 · Open pergola",
  image: "/images/gallery-bridge-twilight.jpg",
  alt: "Wide twilight view under the rooftop pergola looking across the Yamuna River to the lit Signature Bridge",
  ratio: "16/9",
};

const GALLERY_SIDE: readonly GalleryFrame[] = [
  {
    id: "blue-booths",
    caption: "Blue Velvet Booths",
    meta: "Indoor lounge",
    image: "/images/gallery-blue-booths.png",
    alt: "Deep blue velvet banquette booths and cream marble tables inside Signature Cafe Delhi",
    ratio: "4/3",
  },
  {
    id: "morning-rail",
    caption: "First Espresso",
    meta: "08:00 AM · Terrace",
    image: "/images/rooftop-morning-rail.jpg",
    alt: "Two stoneware espresso cups beside the terrace rail facing the Yamuna and Signature Bridge in morning haze",
    ratio: "4/3",
  },
  {
    id: "green-wall",
    caption: "The Green Wall",
    meta: "Botanical corner",
    image: "/images/gallery-green-wall.png",
    alt: "Warm indoor tables beside the green botanical feature wall at Signature Cafe Delhi",
    ratio: "4/3",
  },
  {
    id: "gold-light",
    caption: "Golden Hour Light",
    meta: "Warm pendants",
    image: "/images/gallery-gold-light.png",
    alt: "Golden afternoon and pendant lighting glowing across the cafe seating area",
    ratio: "4/3",
  },
];

const GALLERY_PORTRAIT: GalleryFrame = {
  id: "steamer",
  caption: "From the Steamer",
  meta: "Handmade momos",
  image: "/images/kitchen-steam-momos.jpg",
  alt: "Warm steam rising from freshly lifted bamboo steamer of pleated momos with red sesame chili chutney",
  ratio: "3/4",
};

function PopGalleryCard({
  item,
  delayMs = 0,
  tiltDeg = 0,
  className = "",
  sizes = "(max-width: 768px) 100vw, 33vw",
  innerRef,
}: {
  item: GalleryFrame;
  delayMs?: number;
  tiltDeg?: number;
  className?: string;
  sizes?: string;
  innerRef?: (el: HTMLElement | null) => void;
}) {
  const { motionEnabled } = useMotion();
  const cardRef = useRef<HTMLElement | null>(null);
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setPopped(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const aspectClass =
    item.ratio === "3/4"
      ? "aspect-[3/4]"
      : item.ratio === "16/9"
        ? "aspect-[16/9]"
        : "aspect-[4/3]";

  return (
    <figure
      ref={(el) => {
        cardRef.current = el;
        innerRef?.(el);
      }}
      data-cursor="VIEW"
      className={`will-change-transform ${className}`}
    >
      <div
        style={{
          opacity: popped || !motionEnabled ? 1 : 0,
          transform: motionEnabled
            ? popped
              ? "translate3d(0, 0, 0) scale(1) rotate(0deg)"
              : `translate3d(0, 36px, 0) scale(0.84) rotate(${tiltDeg}deg)`
            : "none",
          transition: motionEnabled
            ? `opacity 640ms cubic-bezier(0.16,1,0.3,1) ${delayMs}ms, transform 840ms cubic-bezier(0.34,1.56,0.64,1) ${delayMs}ms`
            : "none",
        }}
      >
        <div className={`relative w-full overflow-hidden bg-[#061222] ${aspectClass}`}>
          <Image
            src={item.image}
            alt={item.alt}
            fill
            loading="lazy"
            sizes={sizes}
            className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.05]"
          />
        </div>
        <figcaption className="mt-2.5 flex justify-between text-[10px] uppercase tracking-[0.18em] text-[#5B7482]">
          <span>{item.caption}</span>
          <span>{item.meta}</span>
        </figcaption>
      </div>
    </figure>
  );
}

/**
 * Noren Editorial Gallery + Immersive Scroll Zoom + Elastic Photo-Pop Mosaic:
 * - Both desktop AND phone share the pinned scroll-expanding `16:9` twilight centerpiece.
 * - Every single gallery card springs up individually (`scale(0.84) -> scale(1)` with elastic overshoot)
 *   on scroll AND drifts gently via direct-DOM vertical parallax.
 */
export function GalleryMosaicSection() {
  const zoomWrapRef = useRef<HTMLDivElement | null>(null);
  const centerImgRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const sideRefs = useRef<(HTMLElement | null)[]>([]);
  const { motionEnabled } = useMotion();

  useScrollFrame((vh, isMobile) => {
    if (!motionEnabled) return;
    const wrap = zoomWrapRef.current;
    if (wrap) {
      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - vh;
      if (total > 0) {
        const p = clamp01(-rect.top / total);
        if (centerImgRef.current) {
          const startSc = isMobile ? 0.78 : 0.72;
          const range = isMobile ? 0.28 : 0.34;
          centerImgRef.current.style.transform = `scale(${(startSc + p * range).toFixed(4)})`;
        }
        if (overlayRef.current) {
          const alpha = clamp01((p - 0.26) / 0.36);
          overlayRef.current.style.opacity = alpha.toFixed(3);
          overlayRef.current.style.transform = `translate3d(0, ${((1 - alpha) * 20).toFixed(1)}px, 0)`;
        }
      }
    }

    const amp = isMobile ? 10 : 16;
    sideRefs.current.forEach((node, idx) => {
      if (!node) return;
      const gRect = node.getBoundingClientRect();
      const norm = (gRect.top + gRect.height * 0.5 - vh * 0.5) / vh;
      const dir = idx % 2 === 0 ? -1 : 1;
      const y = Math.max(-amp, Math.min(amp, norm * amp * dir));
      node.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    });
  }, motionEnabled);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative w-full overflow-x-clip bg-[#F3EDE2] text-[#14202E]"
    >
      {/* Shared pinned scroll-expanding twilight anchor on BOTH phone & desktop */}
      <div ref={zoomWrapRef} className="relative h-[155vh] bg-[#061222] md:h-[185vh]">
        <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
          <div
            ref={centerImgRef}
            className="relative aspect-[16/9] w-[96vw] max-w-[1440px] overflow-hidden bg-[#061222] will-change-transform"
            style={{ transform: motionEnabled ? "scale(0.78)" : "scale(1)" }}
          >
            <Image
              src={GALLERY_WIDE.image}
              alt={GALLERY_WIDE.alt}
              fill
              loading="eager"
              sizes="100vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061222]/80 via-[#061222]/22 to-[#061222]/40"
            />
          </div>

          <div
            ref={overlayRef}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center text-[#F3EDE2]"
            style={{ opacity: motionEnabled ? 0 : 1 }}
          >
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#E8A54B] drop-shadow-[0_1px_6px_rgba(6,18,34,0.95)] md:text-[11px]">
              Gallery · Inside &amp; Overhead
            </p>
            <h2
              id="gallery-heading"
              className="mt-3 font-display text-[clamp(2.35rem,6vw,5.4rem)] font-light leading-[0.98] tracking-[-0.02em] drop-shadow-[0_2px_16px_rgba(6,18,34,0.85)] md:mt-4"
            >
              Blue booths, warm light,{" "}
              <em className="italic text-[#E8A54B]">open sky.</em>
            </h2>
          </div>
        </div>
      </div>

      {/* Asymmetric Noren photo-pop mosaic (desktop + phone) */}
      <div className="mx-auto max-w-[1400px] px-4 py-16 md:px-6 md:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#14202E]/14 pb-6 sm:flex-row sm:items-end md:mb-14">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#5B7482]">
            The Gallery · Spaces &amp; Craft
          </p>

          <Link
            href="/gallery"
            data-cursor="OPEN"
            className="inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] text-[#14202E] transition-colors hover:text-[#B57419]"
          >
            ( View Full Gallery )
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-10">
          {/* Left 4 cols */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:col-span-4 md:grid-cols-1 md:gap-12">
            <PopGalleryCard
              item={GALLERY_SIDE[0]}
              delayMs={0}
              tiltDeg={-2}
              innerRef={(el) => {
                sideRefs.current[0] = el;
              }}
            />
            <PopGalleryCard
              item={GALLERY_SIDE[1]}
              delayMs={110}
              tiltDeg={1.6}
              innerRef={(el) => {
                sideRefs.current[1] = el;
              }}
            />
          </div>

          {/* Center 4 cols: Exact 3:4 portrait */}
          <PopGalleryCard
            item={GALLERY_PORTRAIT}
            delayMs={140}
            tiltDeg={-1.4}
            className="md:col-span-4 md:pt-12"
            innerRef={(el) => {
              sideRefs.current[2] = el;
            }}
          />

          {/* Right 4 cols */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:col-span-4 md:grid-cols-1 md:gap-12">
            <PopGalleryCard
              item={GALLERY_SIDE[2]}
              delayMs={180}
              tiltDeg={2}
              innerRef={(el) => {
                sideRefs.current[3] = el;
              }}
            />
            <PopGalleryCard
              item={GALLERY_SIDE[3]}
              delayMs={240}
              tiltDeg={-1.6}
              innerRef={(el) => {
                sideRefs.current[4] = el;
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default GalleryMosaicSection;
