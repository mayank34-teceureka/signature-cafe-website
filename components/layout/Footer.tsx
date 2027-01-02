"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { trackEvent } from "@/lib/analytics";
import { CableLink } from "@/components/ui/CableLink";
import { HairlineBridge } from "@/components/ui/HairlineBridge";

const LETTERS = ["S", "I", "G", "N", "A", "T", "U", "R", "E"];

/**
 * Clean Minimal Footer (redesign spec):
 * - Three clear columns ONLY: Visit, Contact, Hours
 * - Giant "SIGNATURE" serif wordmark rising letter by letter
 * - Preserves Motion On/Off toggle and honest phone placeholder
 */
export function Footer() {
  const { motionEnabled, toggleMotion } = useMotion();
  const { openReserve } = useReserve();
  const wordRef = useRef<HTMLDivElement | null>(null);
  const [risen, setRisen] = useState(false);

  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRisen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const motionReduced = !motionEnabled;

  return (
    <footer className="relative z-0 flex min-h-[72svh] w-full flex-col justify-between overflow-x-clip bg-[#061222] px-4 pt-16 pb-8 text-[#F3EDE2] md:px-6 md:pt-24 md:pb-8">
      {/* Three clear columns: Visit · Contact · Hours */}
      <div className="grid w-full grid-cols-1 gap-12 border-b border-[#F3EDE2]/12 pb-16 sm:grid-cols-3 md:gap-8">
        {/* Column 1: Visit */}
        <div className="space-y-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8A54B]">Visit</p>
          <address className="not-italic text-[15px] leading-[1.6] text-[#F3EDE2]/85">
            {SITE.address.line1}
            <br />
            {SITE.address.line2}
            <br />
            {SITE.address.cityPostal}
          </address>
          <div className="flex flex-wrap gap-6 pt-1">
            <CableLink
              href={SITE.address.mapsUrl}
              external
              tone="light"
              onClick={() => trackEvent("directions_click", { source: "footer" })}
            >
              Directions
            </CableLink>
            <CableLink href="/visit" tone="light">
              Plan Visit
            </CableLink>
          </div>
        </div>

        {/* Column 2: Contact */}
        <div className="space-y-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8A54B]">Contact</p>
          <div className="space-y-1.5 text-[15px] leading-[1.6] text-[#F3EDE2]/85">
            {SITE.isPhoneConfirmed && SITE.phoneHref ? (
              <a
                href={SITE.phoneHref}
                onClick={() => trackEvent("call_click", { source: "footer", confirmed: true })}
                className="block transition-colors hover:text-[#E8A54B]"
              >
                {SITE.phoneDisplay}
              </a>
            ) : (
              <p className="text-[#7E97A6]">Direct line confirming</p>
            )}
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("instagram_click", { source: "footer" })}
              className="block transition-colors hover:text-[#E8A54B]"
            >
              {SITE.instagramHandle}
            </a>
          </div>
          <div className="flex flex-wrap gap-6 pt-1">
            <CableLink tone="amber" onClick={() => openReserve("footer")}>
              Reserve
            </CableLink>
            <CableLink href="/menu" tone="light">
              Order Menu
            </CableLink>
          </div>
        </div>

        {/* Column 3: Hours */}
        <div className="space-y-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8A54B]">Hours</p>
          <p className="text-[15px] leading-[1.6] text-[#F3EDE2]/85">
            {SITE.hours.days}
            <br />
            {SITE.hours.display}
          </p>
          <p className="text-[13px] text-[#7E97A6]">{SITE.costAnchor}</p>
          <div className="flex flex-wrap items-center gap-6 pt-1 text-[11px] uppercase tracking-[0.16em] text-[#7E97A6]">
            <Link href="/qr" className="transition-colors hover:text-[#E8A54B]">
              Table QR
            </Link>
            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={motionReduced}
              data-testid="motion-toggle"
              className="cursor-pointer transition-colors hover:text-[#E8A54B]"
            >
              Motion: {motionReduced ? "Off" : "On"}
            </button>
          </div>
        </div>
      </div>

      {/* Pointer-reactive architectural HairlineBridge colophon (lucasmarkes/hairline) */}
      <div className="mx-auto my-8 w-full max-w-[340px] opacity-65 md:my-10 md:max-w-[420px]">
        <HairlineBridge
          interactive
          showAnnotations
          drawProgress={1}
          strokeColor="#F3EDE2"
          accentColor="#E8A54B"
          ariaLabel="Architectural elevation drawing of the Signature Bridge over the Yamuna"
        />
      </div>

      {/* Giant SIGNATURE wordmark rising letter by letter */}
      <div ref={wordRef} className="mt-auto pt-12 md:pt-16">
        <div
          aria-label="Signature Cafe Delhi"
          className="flex w-full justify-between overflow-hidden font-display font-light leading-[0.82] tracking-[-0.02em] text-[#F3EDE2]"
          style={{ fontSize: "clamp(3.2rem, 15.2vw, 15rem)" }}
        >
          {LETTERS.map((ch, idx) => (
            <span
              key={`${ch}-${idx}`}
              aria-hidden="true"
              className="inline-block select-none"
              style={{
                opacity: risen ? 1 : 0,
                transform: motionEnabled
                  ? risen
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(0, 90%, 0)"
                  : "none",
                transitionProperty: motionEnabled ? "transform, opacity" : "opacity",
                transitionDuration: motionEnabled ? "900ms" : "300ms",
                transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                transitionDelay: motionEnabled ? `${idx * 55}ms` : "0ms",
              }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-[#7E97A6] sm:flex-row">
          <span>Signed, from the rooftop.</span>
          <span>© {new Date().getFullYear()} {SITE.name} · Majnu Ka Tilla</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
