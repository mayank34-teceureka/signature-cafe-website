"use client";

import Link from "next/link";
import { CardFanCarousel, type CardFanItem } from "@/components/ui/card-fan-carousel";

const FAN_CARDS: readonly CardFanItem[] = [
  {
    imgUrl: "/images/rooftop-morning-rail.jpg",
    alt: "Morning espressos by the rooftop rail overlooking the Yamuna",
    caption: "08:00 · First Espresso",
  },
  {
    imgUrl: "/images/kitchen-steam-momos.jpg",
    alt: "Bamboo steamer opening over handmade Tibetan momos",
    caption: "From the Steamer",
  },
  {
    imgUrl: "/images/gallery-blue-booths.png",
    alt: "Deep blue velvet banquette booths inside Signature Cafe Delhi",
    caption: "Blue Velvet Booths",
  },
  {
    imgUrl: "/images/chapter-rooftop.png",
    alt: "Open rooftop terrace facing the Signature Bridge at golden hour",
    caption: "Golden Hour Rail",
  },
  {
    imgUrl: "/images/gallery-bridge-twilight.jpg",
    alt: "Twilight pergola looking across the Yamuna to the Signature Bridge",
    caption: "Twilight Across the Water",
  },
  {
    imgUrl: "/images/chapter-kitchen.png",
    alt: "Shared marble table spread with momos, sushi, pizza, and coffee",
    caption: "Many Cravings, One Table",
  },
  {
    imgUrl: "/images/gallery-green-wall.png",
    alt: "Warm indoor cafe tables beside the botanical green wall",
    caption: "The Green Wall",
  },
  {
    imgUrl: "/images/gallery-gold-light.png",
    alt: "Warm pendant lighting glowing across cafe tables",
    caption: "Warm Gold Light",
  },
  {
    imgUrl: "/images/chapter-tonight.png",
    alt: "Evening lounge with wood slat ceiling and warm pendant lights",
    caption: "Blue Booths After Dusk",
  },
];

/**
 * Scrolling Photos Popping Section (21st.dev `Card Fan Carousel` id 14896):
 * - Pops 9 real Signature Cafe Delhi photos out into an elastic fanned arc as you scroll in.
 * - Interactive hover spread on desktop + circular buttons/dots on phone & desktop.
 */
export function PhotoFanSection() {
  return (
    <section
      id="photo-fan"
      aria-labelledby="photo-fan-heading"
      className="relative w-full overflow-x-clip border-t border-[#14202E]/12 bg-[#F3EDE2] px-4 py-16 text-[#14202E] md:px-6 md:py-24"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#14202E]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#5B7482]">
              Moments · Scroll Fan
            </p>
            <h2
              id="photo-fan-heading"
              className="mt-2 font-display text-[clamp(2.2rem,4.2vw,3.5rem)] font-light leading-[1.04] tracking-[-0.02em]"
            >
              Every corner, <em className="italic text-[#8F570A]">in motion.</em>
            </h2>
          </div>

          <Link
            href="/gallery"
            data-cursor="OPEN"
            className="inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] text-[#14202E] transition-colors hover:text-[#B57419]"
          >
            ( Open Full Gallery )
          </Link>
        </div>

        <CardFanCarousel cards={FAN_CARDS} />
      </div>
    </section>
  );
}

export default PhotoFanSection;
