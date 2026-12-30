import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { InnerPageTemplate } from "@/components/layout/InnerPageTemplate";

export const metadata: Metadata = createPageMetadata({
  title: "Tonight — Signature Cafe Delhi",
  description:
    "8 AM coffee. 8 PM fairy lights. Evening tables, blue booths, and the Signature Bridge lit across the Yamuna.",
  path: "/tonight",
  image: "/images/chapter-tonight.png",
});

export default function TonightPage() {
  return (
    <InnerPageTemplate
      eyebrow="// TONIGHT"
      tagline="8 AM coffee. 8 PM fairy lights."
      heroImage="/images/chapter-tonight.png"
      heroAlt="Evening lounge inside Signature Cafe Delhi with deep blue booths and warm pendant lights"
      subChapters={[
        {
          index: "001",
          title: "AFTER DARK",
          body: "Blue booths, warm pendant glass, dark wood slats, and fairy lights strung above the terrace. The bridge draws gold reflections straight across the Yamuna.",
        },
        {
          index: "002",
          title: "SWEET FINISH",
          body: "Nutella pancakes, warm cheese fondue, and tall fluted glasses of peanut butter brownie shake anchor late tables until 10:00 PM.",
        },
        {
          index: "003",
          title: "LIVE EVENINGS",
          body: "Acoustic sets run on select evenings and weekends. Check @signaturecafedelhi before heading up for current timings.",
        },
      ]}
      gallery={[
        { src: "/images/dish-nutella-pancakes.png", alt: "Stacked Nutella pancakes topped with crushed hazelnuts" },
        { src: "/images/dish-cheese-fondue.png", alt: "Warm bubbling cheese fondue with sourdough cubes" },
        { src: "/images/dish-pb-brownie-shake.png", alt: "Peanut butter chocolate brownie thick shake on marble" },
      ]}
      nextLabel="// FIND THE ROOFTOP — VISIT"
      nextHref="/visit"
      nextImage="/images/conversion-night.png"
      nextAlt="Night rooftop view overlooking the illuminated Signature Bridge"
      primaryCtaLabel="Plan Your Visit"
      primaryCtaHref="/visit"
    />
  );
}
