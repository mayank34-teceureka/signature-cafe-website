import type { Metadata } from "next";
import { MapPin, Clock, Phone, Navigation } from "lucide-react";
import { SITE, VISIT_PAGE_COPY } from "@/content/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { getRestaurantJsonLd } from "@/lib/seo/structured-data";
import { BracketLink } from "@/components/ui/BracketLink";
import { HairlineBridge } from "@/components/ui/HairlineBridge";
import {
  ReserveBracketLink,
  ReserveGoldButton,
} from "@/components/integrations/ReserveProvider";

export const metadata: Metadata = createPageMetadata({
  title: "Visit & Reserve — Signature Cafe Delhi",
  description:
    "Directions, hours, parking notes, and direct table request details for Signature Cafe Delhi in Wongdhen House, Majnu Ka Tilla.",
  path: "/visit",
  image: "/images/chapter-rooftop.png",
});

const VISIT_FAQS = [
  {
    q: "Do I need a reservation or can I walk in?",
    a: "Walk-ins are welcome daily from 8:00 AM to 10:00 PM. For sunset or weekend rooftop seating, we recommend calling or messaging ahead once direct confirmation numbers are confirmed.",
  },
  {
    q: "Where is Signature Cafe located inside Majnu Ka Tilla?",
    a: `Find us at ${SITE.address.full}. Enter New Aruna Nagar, follow the lane toward the Yamuna riverbank, and head up to the rooftop and indoor seating.`,
  },
  {
    q: "Is there parking nearby?",
    a: "Yes — lane and street parking are available near New Aruna Nagar and the main approach road. Evenings and weekends can get busy, so cabs or autos dropped at the lane entrance are easiest.",
  },
  {
    q: "Do you have indoor seating as well as the rooftop?",
    a: "Yes. Alongside the open-air rooftop facing the Signature Bridge, we have air-conditioned indoor seating with deep blue booths and the botanical green wall.",
  },
  {
    q: "Is the cafe vegetarian and family friendly?",
    a: "Yes. The menu has wide vegetarian and vegan-friendly options across Tibetan, Italian, Japanese-inspired sushi, breakfast plates, desserts, and drinks, and is welcoming for kids and groups.",
  },
  {
    q: "How much does a typical meal for two cost?",
    a: `${SITE.costAnchor}. Exact dish prices will be confirmed directly on the digital menu once finalised by the cafe.`,
  },
];

export default function VisitPage() {
  const jsonLd = getRestaurantJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="w-full bg-[#F4EBD9] text-[#14202E]">
        {/* Top editorial band */}
        <section className="border-b border-[#14202E]/15 bg-[#0B1D33] px-4 pb-20 pt-32 text-[#F4EBD9] md:px-5 md:pb-24 md:pt-40">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
            {VISIT_PAGE_COPY.eyebrow}
          </p>
          <div className="mt-5 flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <h1 className="max-w-[700px] font-display text-[clamp(3rem,6.5vw,5.4rem)] font-light leading-[0.98] tracking-[-0.02em]">
              {VISIT_PAGE_COPY.title}
            </h1>
            <p className="max-w-[360px] text-[15px] leading-[1.65] text-[#F4EBD9]/78">
              {VISIT_PAGE_COPY.intro}
            </p>
          </div>
        </section>

        {/* Architectural Location Block + Practical Details */}
        <section className="grid grid-cols-1 border-b border-[#14202E]/15 lg:grid-cols-12">
          {/* Styled architectural coordinates & bridge elevation panel */}
          <div className="flex flex-col justify-between border-b border-[#14202E]/15 bg-[#061222] p-6 text-[#F4EBD9] md:p-10 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B]">
                  {"// COORDINATES"}
                </p>
                <p className="mt-2 font-mono text-[13px] tracking-[0.14em] text-[#F4EBD9]">
                  {SITE.address.coordinates.lat.toFixed(6)}° N,{" "}
                  {SITE.address.coordinates.lng.toFixed(6)}° E
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EBD9]/50">
                YAMUNA BANK
              </span>
            </div>

            <div className="my-12 border-y border-[#F4EBD9]/12 py-10">
              <HairlineBridge
                className="mx-auto w-full max-w-[540px]"
                strokeColor="#F4EBD9"
                accentColor="#C9A24B"
                showAnnotations
                interactive
                ariaLabel="Architectural elevation of the Signature Bridge facing the cafe rooftop"
              />
            </div>

            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EBD9]/55">
                  OPEN IN GOOGLE MAPS
                </p>
                <p className="max-w-[360px] text-[14px] leading-[1.55] text-[#F4EBD9]/85">
                  {SITE.address.full}
                </p>
              </div>

              <BracketLink
                href={SITE.address.mapsUrl}
                external
                className="text-[#C9A24B] hover:text-[#F4EBD9]"
              >
                {VISIT_PAGE_COPY.directionsCta}
              </BracketLink>
            </div>
          </div>

          {/* Honest hours, address & pending phone confirmation block */}
          <div className="flex flex-col justify-between bg-[#F4EBD9] lg:col-span-5">
            <div className="divide-y divide-[#14202E]/15">
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#14202E]/60">
                  <Clock className="h-3.5 w-3.5 text-[#C9A24B]" strokeWidth={1.5} />
                  {VISIT_PAGE_COPY.hoursHeading}
                </div>
                <p className="mt-3 font-display text-[32px] font-light leading-[1.1] text-[#14202E]">
                  {SITE.hours.display}
                </p>
                <p className="mt-1.5 text-[13px] text-[#14202E]/70">
                  {SITE.hours.days} · {SITE.hours.footnote}
                </p>
              </div>

              <div className="p-6 md:p-8">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#14202E]/60">
                  <MapPin className="h-3.5 w-3.5 text-[#C9A24B]" strokeWidth={1.5} />
                  {VISIT_PAGE_COPY.addressHeading}
                </div>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#14202E]">
                  {SITE.address.line1}
                  <br />
                  {SITE.address.line2}
                  <br />
                  {SITE.address.cityPostal}
                </p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/55">
                  {SITE.address.rooftopNote} · {SITE.costAnchor}
                </p>
              </div>

              <div className="p-6 md:p-8">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#14202E]/60">
                  <Phone className="h-3.5 w-3.5 text-[#C9A24B]" strokeWidth={1.5} />
                  {VISIT_PAGE_COPY.contactHeading}
                </div>
                {SITE.isPhoneConfirmed && SITE.phoneHref ? (
                  <p className="mt-3 font-mono text-[14px] tracking-[0.1em] text-[#14202E]">
                    <a href={SITE.phoneHref} className="underline underline-offset-4">
                      {SITE.phoneDisplay}
                    </a>
                  </p>
                ) : (
                  <>
                    <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#3A2A1E]">
                      Phone confirmation pending
                    </p>
                    <p className="mt-2 max-w-[360px] text-[13px] leading-[1.6] text-[#14202E]/72">
                      {VISIT_PAGE_COPY.phonePendingCopy}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Reserve Block — ZERO fake booking form, opens honest ReserveSheet */}
            <div className="border-t border-[#14202E]/15 bg-[#0B1D33] p-6 text-[#F4EBD9] md:p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B]">
                {"// TABLE REQUEST"}
              </p>
              <p className="mt-2.5 max-w-[340px] text-[14px] leading-[1.6] text-[#F4EBD9]/78">
                Open the call &amp; WhatsApp choice sheet with a ready-to-copy message. No fake
                booking forms.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-5">
                <ReserveGoldButton source="visit_page">
                  Reserve a Table
                </ReserveGoldButton>
                <BracketLink href={SITE.instagramUrl} external>
                  {SITE.instagramHandle}
                </BracketLink>
              </div>
            </div>
          </div>
        </section>

        {/* Getting here / Parking */}
        <section className="grid grid-cols-1 border-b border-[#14202E]/15 px-4 py-20 md:px-5 md:py-24 lg:grid-cols-12 lg:gap-10">
          <div className="mb-8 lg:col-span-4 lg:mb-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
              {"// GETTING HERE"}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,2.8rem)] font-light leading-[1.06]">
              Walk in from the lane.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-px border border-[#14202E]/15 bg-[#14202E]/15 sm:grid-cols-3 lg:col-span-8">
            <div className="flex flex-col justify-between gap-6 bg-[#F4EBD9] p-6">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/55">
                <Navigation className="h-3.5 w-3.5 text-[#C9A24B]" strokeWidth={1.5} />
                01 · By Cab / Auto
              </div>
              <p className="text-[14px] leading-[1.6] text-[#14202E]/80">
                Set your drop to Wongdhen House, New Aruna Nagar (Majnu Ka Tilla). Follow the
                pedestrian lane toward the riverfront block.
              </p>
            </div>
            <div className="flex flex-col justify-between gap-6 bg-[#F4EBD9] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/55">
                02 · Parking
              </p>
              <p className="text-[14px] leading-[1.6] text-[#14202E]/80">
                Nearby lane and street parking are available around the approach to Majnu Ka Tilla.
                Arrive early for golden-hour weekends.
              </p>
            </div>
            <div className="flex flex-col justify-between gap-6 bg-[#F4EBD9] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/55">
                03 · Best Hours
              </p>
              <p className="text-[14px] leading-[1.6] text-[#14202E]/80">
                8:00 AM – 11:00 AM for calm morning coffee. 5:00 PM onward when the cables of the
                Signature Bridge catch the dusk light.
              </p>
            </div>
          </div>
        </section>

        {/* Accessible native FAQ accordion */}
        <section
          aria-labelledby="faq-heading"
          className="px-4 py-20 md:px-5 md:py-28"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
                {"// FAQ"}
              </p>
              <h2
                id="faq-heading"
                className="mt-3 font-display text-[clamp(2rem,3.4vw,2.8rem)] font-light leading-[1.06]"
              >
                Before you climb the stairs.
              </h2>
              <div className="mt-8 flex flex-wrap gap-4">
                <BracketLink
                  href="/menu"
                  className="text-[#14202E] hover:text-[#C9A24B] [&>span[aria-hidden]]:text-[#14202E]/45"
                >
                  {VISIT_PAGE_COPY.menuCta}
                </BracketLink>
                <ReserveBracketLink
                  source="visit_faq"
                  className="text-[#14202E] hover:text-[#C9A24B] [&>span[aria-hidden]]:text-[#14202E]/45"
                >
                  Reserve a Table
                </ReserveBracketLink>
              </div>
            </div>

            <div className="border-t border-[#14202E]/15 lg:col-span-8">
              {VISIT_FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group border-b border-[#14202E]/15"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-[24px] font-light leading-[1.2] text-[#14202E] marker:hidden">
                    <span>{item.q}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 font-mono text-[13px] text-[#C9A24B] transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <div className="max-w-[600px] pb-6 text-[14px] leading-[1.7] text-[#14202E]/75">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
