import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { KitchenExperience } from "@/components/pages/KitchenExperience";

export const metadata: Metadata = createPageMetadata({
  title: "The Kitchen — Signature Cafe Delhi",
  description:
    "Tibetan breakfast, kothey momos, sushi, smash burgers, pasta, wood-fired style pizza, desserts and coffee at one table in Majnu Ka Tilla.",
  path: "/the-kitchen",
  image: "/images/chapter-kitchen.png",
});

export default function TheKitchenPage() {
  return <KitchenExperience />;
}
