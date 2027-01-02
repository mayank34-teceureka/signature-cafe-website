import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { TonightExperience } from "@/components/pages/TonightExperience";

export const metadata: Metadata = createPageMetadata({
  title: "Tonight — Signature Cafe Delhi",
  description:
    "8 AM coffee. 8 PM fairy lights. Evening tables, blue booths, and the Signature Bridge lit across the Yamuna.",
  path: "/tonight",
  image: "/images/gallery-bridge-twilight.jpg",
});

export default function TonightPage() {
  return <TonightExperience />;
}
