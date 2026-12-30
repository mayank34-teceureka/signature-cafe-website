import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { InnerPageTemplate } from "@/components/layout/InnerPageTemplate";

export const metadata: Metadata = createPageMetadata({
  title: "The Rooftop — Signature Cafe Delhi",
  description:
    "Open terrace and indoor booths in Majnu Ka Tilla overlooking the Yamuna River and Signature Bridge.",
  path: "/the-rooftop",
  image: "/images/chapter-rooftop.png",
});

export default function TheRooftopPage() {
  return (
    <InnerPageTemplate
      eyebrow="// THE ROOFTOP"
      tagline="Above the Yamuna, facing steel and light."
      heroImage="/images/chapter-rooftop.png"
      heroAlt="Open rooftop terrace at Signature Cafe Delhi facing the Signature Bridge at golden hour"
      subChapters={[
        {
          index: "001",
          title: "THE VIEW",
          body: "Open air, dark steel rail, and the Signature Bridge across the water. Arrive before sunset when the river turns flat and gold light crosses the deck.",
        },
        {
          index: "002",
          title: "TWO LEVELS",
          body: "Terrace seating for slow evenings under string lights. Indoor blue velvet booths under dark wood slats for quiet mornings and long afternoons.",
        },
        {
          index: "003",
          title: "WHEN TO COME",
          body: "8:00 AM brings morning light, WiFi, and Tibetan breakfast. After 6:00 PM, fairy lights wake above the marble tables.",
        },
      ]}
      gallery={[
        { src: "/images/gallery-gold-light.png", alt: "Golden fairy lights across the rooftop pergola" },
        { src: "/images/gallery-blue-booths.png", alt: "Deep navy velvet banquette booths indoors" },
        { src: "/images/gallery-green-wall.png", alt: "Botanical green wall and warm pendant lights" },
      ]}
      nextLabel="// NEXT CHAPTER — THE KITCHEN"
      nextHref="/the-kitchen"
      nextImage="/images/chapter-kitchen.png"
      nextAlt="Shared table spread of kothey momos, sushi, butter tea and cold coffee"
      primaryCtaLabel="Visit & Directions"
      primaryCtaHref="/visit"
    />
  );
}
