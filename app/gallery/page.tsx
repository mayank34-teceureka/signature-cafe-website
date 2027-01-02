import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo/metadata";
import { GalleryExperience } from "@/components/pages/GalleryExperience";

export const metadata: Metadata = createPageMetadata({
  title: "Gallery — Signature Cafe Delhi",
  description:
    "Inside Signature Cafe Delhi in Majnu Ka Tilla: deep blue booths, the botanical green wall, golden pendant light, rooftop tables, and the Signature Bridge after dark.",
  path: "/gallery",
  image: "/images/gallery-bridge-twilight.jpg",
});

export default function GalleryPage() {
  return <GalleryExperience />;
}
