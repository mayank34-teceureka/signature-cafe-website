"use client";

import React from "react";
import Link from "next/link";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { trackEvent } from "@/lib/analytics";
import { BracketLink } from "@/components/ui/BracketLink";
import { SignatureWordmark } from "@/components/ui/SignatureWordmark";
import { useReserve } from "@/components/integrations/ReserveProvider";

/**
 * Noren Guide §7 — Dark field (~100vh), pinned reveal underneath final photo.
 * - Four loose tiny-type cream mono zones, ZERO boxes, ZERO divider rules:
 *     1. Address at far left (~1% x)
 *     2. Contact + Instagram + "Signed, from the rooftop." near centre (~50% x)
 *     3. Opening hours at ~73–75% x
 *     4. Links & Motion toggle lower-right
 * - Giant real Signature Cafe logo bottom-left (~49% vw rhythm).
 * - Tiny copyright bottom-right.
 */
export function Footer() {
  const { motionEnabled, toggleMotion } = useMotion();
  const { openReserve } = useReserve();
  const motionReduced = !motionEnabled;

  return (
    <footer className="relative z-0 flex min-h-[86svh] w-full flex-col justify-between overflow-x-clip overflow-y-hidden bg-[#013668] px-4 pt-12 pb-24 text-[#F4EBD9] md:sticky md:bottom-0 md:px-5 md:pt-14 md:pb-6">
      {/* Whisper-soft golden ambient pool glowing behind the giant footer logo */}
      <div
        aria-hidden="true"
        className="sig-soft-breath pointer-events-none absolute -bottom-24 -left-24 h-[62vh] w-[58vw]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,162,75,0.18) 0%, rgba(244,235,217,0.05) 38%, rgba(1,54,104,0) 70%)",
        }}
      />

      {/* Upper 4 loose tiny-type mono zones — NO boxes, NO borders, NO divider rules */}
      <div className="relative z-10 grid w-full grid-cols-1 gap-10 font-mono text-[11px] uppercase leading-[1.7] tracking-[0.18em] sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
        {/* Zone 1: Address far left */}
        <div className="space-y-3 lg:col-span-4">
          <p className="text-[#C9A24B]">{"// LOCATION"}</p>
          <address className="not-italic text-[#F4EBD9]/85">
            {SITE.address.line1}
            <br />
            {SITE.address.line2}
            <br />
            {SITE.address.cityPostal}
          </address>
          <div className="pt-1">
            <BracketLink
              href={SITE.address.mapsUrl}
              external
              tone="light"
              onClick={() => trackEvent("directions_click", { source: "footer" })}
            >
              Directions
            </BracketLink>
          </div>
        </div>

        {/* Zone 2: Contact + sign-off near centre (~50% x) */}
        <div className="space-y-3 lg:col-span-4 lg:col-start-6">
          <p className="text-[#C9A24B]">{"// CONTACT"}</p>
          <div className="space-y-1 text-[#F4EBD9]/85">
            {SITE.isPhoneConfirmed && SITE.phoneHref ? (
              <a
                href={SITE.phoneHref}
                onClick={() =>
                  trackEvent("call_click", { source: "footer", confirmed: true })
                }
                className="block transition-colors hover:text-[#C9A24B]"
              >
                {SITE.phoneDisplay}
              </a>
            ) : (
              <p className="text-[#F4EBD9]/65">Direct line confirming</p>
            )}
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("instagram_click", { source: "footer" })}
              className="block transition-colors hover:text-[#C9A24B]"
            >
              {SITE.instagramHandle}
            </a>
          </div>
          <p className="pt-1 text-[#C9A24B]">{SITE.footerPunLine}</p>
          <div className="flex flex-wrap gap-5 pt-1">
            <BracketLink onClick={() => openReserve("footer")} tone="light">
              Reserve
            </BracketLink>
            <BracketLink href="/visit" tone="light">
              Visit
            </BracketLink>
          </div>
        </div>

        {/* Zone 3: Opening hours at ~75% x */}
        <div className="space-y-3 lg:col-span-2 lg:col-start-10">
          <p className="text-[#C9A24B]">{"// HOURS"}</p>
          <p className="text-[#F4EBD9]/85">
            {SITE.hours.days}
            <br />
            {SITE.hours.display}
          </p>
          <p className="text-[#F4EBD9]/55">{SITE.costAnchor}</p>
        </div>

        {/* Zone 4: Links + Motion toggle lower-right */}
        <div className="flex flex-col items-start gap-2.5 lg:col-span-1 lg:col-start-12 lg:items-end lg:text-right">
          <Link href="/menu" className="text-[#F4EBD9]/80 transition-colors hover:text-[#C9A24B]">
            Menu
          </Link>
          <Link href="/gallery" className="text-[#F4EBD9]/80 transition-colors hover:text-[#C9A24B]">
            Gallery
          </Link>
          <Link href="/qr" className="text-[#F4EBD9]/80 transition-colors hover:text-[#C9A24B]">
            Table QR
          </Link>
          <button
            type="button"
            onClick={toggleMotion}
            aria-pressed={motionReduced}
            className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[#F4EBD9]/75 transition-colors hover:text-[#C9A24B]"
            data-testid="motion-toggle"
          >
            <span
              aria-hidden="true"
              className={`inline-block h-[4px] w-[4px] ${
                motionReduced ? "bg-[#F4EBD9]/35" : "bg-[#C9A24B]"
              }`}
            />
            <span>{motionReduced ? "Motion: Off" : "Motion: On"}</span>
          </button>
        </div>
      </div>

      {/* Bottom rhythm: giant real Signature Cafe logo left, copyright right */}
      <div className="relative z-10 mt-auto flex flex-col justify-between gap-6 pt-16 md:flex-row md:items-end">
        <SignatureWordmark variant="footer" tone="light" />
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EBD9]/55">
          © {new Date().getFullYear()} {SITE.name} · Majnu Ka Tilla
        </p>
      </div>
    </footer>
  );
}

export default Footer;
