import type { Metadata } from "next";
import { CHAPTERS } from "@/content/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getRestaurantJsonLd } from "@/lib/seo/structured-data";
import { HeroCurtainSection } from "@/components/home/HeroCurtainSection";
import { EssenceSection } from "@/components/home/EssenceSection";
import { CafeVibeSection } from "@/components/home/CafeVibeSection";
import { ChapterSplitSingle } from "@/components/home/ChapterSplitSingle";
import { MovingPlatesSection } from "@/components/home/MovingPlatesSection";
import { ConversionSection } from "@/components/home/ConversionSection";

export const metadata: Metadata = createPageMetadata({
  title:
    "Signature Cafe Delhi — Rooftop Cafe in Majnu Ka Tilla | Yamuna & Signature Bridge View",
  description:
    "Rooftop cafe in Majnu Ka Tilla overlooking the Yamuna River and Signature Bridge. Open daily 8 AM – 10 PM. Browse the menu, gallery, and visit details.",
  path: "/",
  image: "/images/hero-poster.png",
});

/**
 * Exact Noren Homepage Flow:
 *  1. Header (no background bar) + Explore overlay (in layout.tsx)
 *  2. Hero (#013668 blue field with logo -> full-bleed rooftop photo)
 *  3. // THE ESSENCE manifesto (cream, centred narrow paragraph)
 *  4. Chapter 01 // THE ROOFTOP (50/50 split)
 *  5. Chapter 02 // THE KITCHEN (50/50 split)
 *  6. Moving Plates Section (interactive editorial dish showcase)
 *  7. Chapter 03 // TONIGHT (50/50 split)
 *  8. Around-the-table conversion (100vh full-bleed photo + wide-gap bracket links)
 *  9. Footer (pinned reveal — in layout.tsx)
 */
export default function HomePage() {
  const jsonLd = getRestaurantJsonLd();
  const [rooftop, kitchen, tonight] = CHAPTERS;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative w-full bg-[#013668]">
        <HeroCurtainSection />
        <EssenceSection />
        <CafeVibeSection />

        <ChapterSplitSingle
          id={rooftop.id}
          eyebrow={rooftop.eyebrow}
          indexLabel={`${rooftop.index} / 03`}
          headline={rooftop.headline}
          body={rooftop.body}
          image={rooftop.image}
          imageAlt={rooftop.imageAlt}
          footnote={rooftop.footnote}
          ctaHref="/the-rooftop"
        />

        <ChapterSplitSingle
          id={kitchen.id}
          eyebrow={kitchen.eyebrow}
          indexLabel={`${kitchen.index} / 03`}
          headline={kitchen.headline}
          body={kitchen.body}
          image={kitchen.image}
          imageAlt={kitchen.imageAlt}
          footnote={kitchen.footnote}
          ctaHref="/the-kitchen"
        />

        <MovingPlatesSection />

        <ChapterSplitSingle
          id={tonight.id}
          eyebrow={tonight.eyebrow}
          indexLabel={`${tonight.index} / 03`}
          headline={tonight.headline}
          body={tonight.body}
          image={tonight.image}
          imageAlt={tonight.imageAlt}
          footnote={tonight.footnote}
          ctaHref="/tonight"
        />

        <ConversionSection />
      </div>
    </>
  );
}
