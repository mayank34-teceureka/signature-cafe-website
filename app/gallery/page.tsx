import type { Metadata } from "next";
import { GALLERY_ITEMS, GALLERY_PAGE_COPY, SITE } from "@/content/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { InsideCafeSection } from "@/components/home/InsideCafeSection";
import { BracketLink } from "@/components/ui/BracketLink";
import { ReserveBracketLink } from "@/components/integrations/ReserveProvider";

export const metadata: Metadata = createPageMetadata({
  title: "Gallery — Signature Cafe Delhi",
  description:
    "Inside Signature Cafe Delhi in Majnu Ka Tilla: deep blue booths, the botanical green wall, golden pendant light, rooftop tables, and the Signature Bridge after dark.",
  path: "/gallery",
  image: "/images/gallery-blue-booths.png",
});

export default function GalleryPage() {
  return (
    <div className="w-full bg-[#0B1D33] text-[#F4EBD9]">
      <section className="px-4 pb-12 pt-32 md:px-5 md:pb-16 md:pt-40">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
          {GALLERY_PAGE_COPY.eyebrow}
        </p>
        <div className="mt-5 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <h1 className="max-w-[720px] font-display text-[clamp(3rem,6.4vw,5.2rem)] font-light leading-[0.98] tracking-[-0.02em]">
            {GALLERY_PAGE_COPY.title}
          </h1>
          <div className="max-w-[360px] space-y-5">
            <p className="text-[15px] leading-[1.65] text-[#F4EBD9]/78">
              {GALLERY_PAGE_COPY.intro}
            </p>
            <BracketLink
              href={SITE.instagramUrl}
              external
              className="text-[#C9A24B] hover:text-[#F4EBD9]"
            >
              {SITE.instagramHandle}
            </BracketLink>
          </div>
        </div>
      </section>

      <InsideCafeSection
        id="gallery-archive"
        items={GALLERY_ITEMS}
        eyebrow="// SELECTED FRAMES"
        heading="Rooftop, river, and room."
        showFullGalleryLink={false}
        tone="night"
      />

      <section className="border-t border-[#F4EBD9]/15 bg-[#F4EBD9] px-4 py-20 text-[#14202E] md:px-5 md:py-24">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-[460px] space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
              {"// COME SEE IT IN PERSON"}
            </p>
            <h2 className="font-display text-[clamp(2.2rem,3.6vw,3rem)] font-light leading-[1.06]">
              Open daily, {SITE.hours.display}.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-8">
            <BracketLink
              href="/menu"
              className="text-[#14202E] hover:text-[#C9A24B] [&>span[aria-hidden]]:text-[#14202E]/45"
            >
              See the Menu
            </BracketLink>
            <ReserveBracketLink
              source="gallery_footer"
              className="text-[#14202E] hover:text-[#C9A24B] [&>span[aria-hidden]]:text-[#14202E]/45"
            >
              Reserve a Table
            </ReserveBracketLink>
          </div>
        </div>
      </section>
    </div>
  );
}
