import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getRestaurantJsonLd } from "@/lib/seo/structured-data";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { EssenceScroll } from "@/components/home/EssenceScroll";
import { CafeLensPortal } from "@/components/home/CafeLensPortal";
import { ScrollProgressRail } from "@/components/home/ScrollProgressRail";
import { DayToNightSection } from "@/components/home/DayToNightSection";
import { ChapterAlternating } from "@/components/home/ChapterAlternating";
import { SignatureDishesHorizontal } from "@/components/home/SignatureDishesHorizontal";
import { ReserveBand } from "@/components/home/ReserveBand";

export const metadata: Metadata = createPageMetadata({
  title:
    "Signature Cafe Delhi — Rooftop Cafe in Majnu Ka Tilla | Yamuna & Signature Bridge View",
  description:
    "A slow rooftop cafe above the Yamuna in Majnu Ka Tilla facing the Signature Bridge. Open daily 8:00 AM – 10:00 PM.",
  path: "/",
  image: "/images/hero-poster.png",
});

/**
 * Exact Redesign Homepage Order (30 Dec 2026 brief):
 *  1. Hero (slow 5-photo slideshow, framed shrink on scroll)
 *  2. Essence (words brighten one by one on scroll)
 *  3. Day to night (pinned 08:00 -> 22:00 clock, cream -> amber -> navy, fairy lights)
 *  4. Rooftop (image left, alternating)
 *  5. Kitchen (image right, alternating)
 *  6. Tonight (image left, alternating)
 *  7. Signature dishes (horizontal scroll desktop / swipe mobile, large dynamic dish name)
 *  8. Reserve ("Your table's waiting" + slow scaling night view)
 *  9. Footer (3 columns Visit / Contact / Hours + giant letter-by-letter SIGNATURE)
 */
export default function HomePage() {
  const jsonLd = getRestaurantJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ScrollProgressRail />

      <div className="relative w-full bg-[#061222]">
        <HeroSlideshow />
        <EssenceScroll />
        <CafeLensPortal />
        <DayToNightSection />

        <ChapterAlternating
          id="the-rooftop"
          index="01"
          eyebrow="The Rooftop"
          headline="Open sky above the river."
          body="Two levels overlooking the Yamuna and the leaning steel arc of the Signature Bridge. Come for golden hour by the rail or quiet mornings indoors."
          image="/images/chapter-rooftop.png"
          imageAlt="Open rooftop terrace with wood pergola and cane seating facing the Signature Bridge"
          ctaLabel="Explore Rooftop"
          ctaHref="/the-rooftop"
          imageRight={false}
          tone="cream"
        />

        <ChapterAlternating
          id="the-kitchen"
          index="02"
          eyebrow="The Kitchen"
          headline="Many cravings, one table."
          body="Tibetan breakfast and butter tea at 8 AM. Kothey momos, veg sushi, vodka stracciatella pasta, smash burgers and wood-fired pizza all day long."
          image="/images/chapter-kitchen.png"
          imageAlt="Overhead spread of kothey momos, sushi, butter tea and cold coffee on cream marble"
          ctaLabel="Browse Menu"
          ctaHref="/menu"
          imageRight={true}
          tone="cream"
        />

        <ChapterAlternating
          id="tonight"
          index="03"
          eyebrow="Tonight"
          headline="Blue booths & fairy lights."
          body="As dusk falls, warm pendants glow under dark wood slats and the bridge lights up outside. Evening live-music schedule confirmed directly via @signaturecafedelhi."
          image="/images/chapter-tonight.png"
          imageAlt="Deep blue velvet booths, dark wood slat ceiling, green wall and warm evening lights"
          ctaLabel="See Tonight"
          ctaHref="/tonight"
          imageRight={false}
          tone="cream"
        />

        <SignatureDishesHorizontal />
        <ReserveBand />
      </div>
    </>
  );
}
