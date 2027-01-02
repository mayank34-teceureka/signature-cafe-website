import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getRestaurantJsonLd } from "@/lib/seo/structured-data";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { EssenceScroll } from "@/components/home/EssenceScroll";
import { DayToNightSection } from "@/components/home/DayToNightSection";
import { BridgeAtmosphereBand } from "@/components/home/BridgeAtmosphereBand";
import { ChapterAlternating } from "@/components/home/ChapterAlternating";
import { SignatureDishesHorizontal } from "@/components/home/SignatureDishesHorizontal";
import { GalleryMosaicSection } from "@/components/home/GalleryMosaicSection";
import { PhotoFanSection } from "@/components/home/PhotoFanSection";
import { InstagramReelsShowcase } from "@/components/home/InstagramReelsShowcase";
import { TastingMenuPreview } from "@/components/home/TastingMenuPreview";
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
 * Signature Cafe Delhi Homepage:
 *  1. HeroSlideshow — Night Navy single-logo Beat 1 (+ HairlineBridge) -> 5-photo slideshow Beat 2
 *  2. EssenceScroll — Warm Cream manifesto with live Delhi IST status + word-by-word scroll brighten
 *  3. DayToNightSection — Desktop pin 08:00->22:00 / Mobile interactive scrubber + fairy lights
 *  4. BridgeAtmosphereBand — Velocity-responsive sideways typography (21st.dev 19083 pattern)
 *  5. ChapterAlternating x3 — Noren asymmetric paired chapters with exact ratio-matched photos
 *  6. SignatureDishesHorizontal — 10 floating top-down cutout plates with turntable scroll rotation
 *  7. GalleryMosaicSection — 21st.dev Immersive Scroll Gallery (2025 pattern) + ratio-matched mosaic
 *  8. TastingMenuPreview — Flat Warm Cream restaurant menu board pulled from menu.seed.json
 *  9. ReserveBand — Candlelit night terrace + "Your table's waiting."
 */
export default function HomePage() {
  const jsonLd = getRestaurantJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative w-full bg-[#061222]">
        <HeroSlideshow />
        <EssenceScroll />
        <DayToNightSection />
        <BridgeAtmosphereBand />

        <ChapterAlternating
          id="the-rooftop"
          index="01"
          eyebrow="The Rooftop"
          headline="Open sky above the river."
          body="Two levels overlooking the Yamuna and the leaning steel arc of the Signature Bridge. Come for golden hour by the rail or quiet mornings with two espressos on cool marble."
          image="/images/chapter-rooftop.png"
          imageAlt="Open rooftop terrace with wood pergola and cane seating facing the Signature Bridge"
          imageRatio="3/4"
          secondaryImage="/images/rooftop-morning-rail.jpg"
          secondaryAlt="Two stoneware espresso cups beside the terrace rail overlooking the Yamuna and Signature Bridge"
          secondaryRatio="4/3"
          secondaryCaption="08:00 AM · Terrace rail & morning light"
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
          body="Tibetan breakfast and butter tea at 8 AM. Handmade steamed momos, crisp kothey, veg sushi, vodka stracciatella pasta, smash burgers and wood-fired pizza all day long."
          image="/images/chapter-kitchen.png"
          imageAlt="Overhead spread of kothey momos, sushi, butter tea and cold coffee on cream marble"
          imageRatio="3/4"
          secondaryImage="/images/kitchen-steam-momos.jpg"
          secondaryAlt="Bamboo steamer lifted open revealing hot steamed momos with rising steam and sesame chili chutney"
          secondaryRatio="3/4"
          secondaryCaption="From the steamer · Handmade daily"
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
          imageRatio="3/4"
          secondaryImage="/images/gallery-bridge-twilight.jpg"
          secondaryAlt="Twilight view under the timber pergola across the Yamuna to the lit Signature Bridge"
          secondaryRatio="16/9"
          secondaryCaption="After dusk · The view across the water"
          ctaLabel="See Tonight"
          ctaHref="/tonight"
          imageRight={false}
          tone="cream"
        />

        <SignatureDishesHorizontal />
        <GalleryMosaicSection />
        <PhotoFanSection />
        <InstagramReelsShowcase />
        <TastingMenuPreview />
        <ReserveBand />
      </div>
    </>
  );
}
