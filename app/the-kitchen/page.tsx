import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { InnerPageTemplate } from "@/components/layout/InnerPageTemplate";

export const metadata: Metadata = createPageMetadata({
  title: "The Kitchen — Signature Cafe Delhi",
  description:
    "Tibetan breakfast, kothey momos, sushi, smash burgers, pasta, wood-fired style pizza, desserts and coffee at one table in Majnu Ka Tilla.",
  path: "/the-kitchen",
  image: "/images/chapter-kitchen.png",
});

export default function TheKitchenPage() {
  return (
    <InnerPageTemplate
      eyebrow="// THE KITCHEN"
      tagline="Many kitchens. One marble table."
      heroImage="/images/chapter-kitchen.png"
      heroAlt="Shared spread of Tibetan kothey momos, sushi, pizza, butter tea and cold coffee on marble"
      subChapters={[
        {
          index: "001",
          title: "NOBODY COMPROMISES",
          body: "Kothey momos and butter tea for one seat. Veg sushi boat, vodka stracciatella pasta, or a lamb smash burger for the next. Everything arrives together.",
        },
        {
          index: "002",
          title: "MORNING TO NIGHT",
          body: "All-day breakfast starts at 8:00 AM alongside espresso and cold coffee. Evenings lean into cheese fondue, pizza, Nutella pancakes, and peanut butter brownie shakes.",
        },
        {
          index: "003",
          title: "THE FULL MENU",
          body: "Browse every category, dietary label, and table shortlist inside our fast QR menu — zero PDFs, built to open cleanly on any phone.",
        },
      ]}
      gallery={[
        { src: "/images/dish-kothey-momos.png", alt: "Pan-seared Tibetan kothey momos with chili sesame chutney" },
        { src: "/images/dish-vodka-pasta.png", alt: "Pink vodka tomato rigatoni topped with fresh stracciatella" },
        { src: "/images/dish-lamb-smash-burger.png", alt: "Crispy-edged smashed lamb burger on toasted brioche" },
      ]}
      nextLabel="// NEXT CHAPTER — TONIGHT"
      nextHref="/tonight"
      nextImage="/images/chapter-tonight.png"
      nextAlt="Deep blue booths, dark wood ceiling, and warm evening light inside Signature Cafe Delhi"
      primaryCtaLabel="Open Digital Menu"
      primaryCtaHref="/menu"
    />
  );
}
