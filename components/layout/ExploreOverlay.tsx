"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SITE } from "@/content/site";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { trackEvent } from "@/lib/analytics";
import { CableLink } from "@/components/ui/CableLink";
import { SignatureWordmark } from "@/components/ui/SignatureWordmark";

export interface ExploreOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

const PRIMARY_LINKS = [
  { label: "Home", href: "/", preview: "/images/hero-poster.png", alt: "Signature Cafe rooftop at dusk overlooking the Signature Bridge" },
  { label: "Order / Menu", href: "/menu", preview: "/images/chapter-kitchen.png", alt: "Shared spread of kothey momos, sushi, butter tea and cold coffee" },
  { label: "Rooftop", href: "/the-rooftop", preview: "/images/chapter-rooftop.png", alt: "Open rooftop terrace above the Yamuna at golden hour" },
  { label: "Kitchen", href: "/the-kitchen", preview: "/images/dish-kothey-momos.png", alt: "Pan-seared Tibetan kothey momos with chili chutney" },
  { label: "Tonight", href: "/tonight", preview: "/images/chapter-tonight.png", alt: "Deep blue velvet booths under warm evening pendant lights" },
  { label: "Gallery", href: "/gallery", preview: "/images/gallery-blue-booths.png", alt: "Blue booths and marble tables inside Signature Cafe" },
  { label: "Visit", href: "/visit", preview: "/images/conversion-night.png", alt: "Night view of the illuminated Signature Bridge" },
] as const;

/**
 * Full-screen Editorial Menu Overlay:
 * - Large calm serif navigation links on left
 * - Order, Call, and WhatsApp neatly housed here (uncluttering header!)
 * - On desktop, hovering any link smoothly previews its photograph on the right
 */
export function ExploreOverlay({ isOpen, onClose, triggerRef }: ExploreOverlayProps) {
  const { openReserve } = useReserve();
  const [activeIdx, setActiveIdx] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 100);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      triggerRef?.current?.focus();
    };
  }, [isOpen, onClose, triggerRef]);

  const handleAction = (kind: "reserve" | "call" | "whatsapp") => {
    onClose();
    if (kind === "call" && SITE.isPhoneConfirmed && SITE.phoneHref) {
      trackEvent("call_click", { source: "explore_overlay", confirmed: true });
      window.location.href = SITE.phoneHref;
      return;
    }
    if (kind === "whatsapp" && SITE.isPhoneConfirmed && SITE.whatsappHref) {
      trackEvent("whatsapp_click", { source: "explore_overlay", confirmed: true });
      window.open(SITE.whatsappHref, "_blank", "noopener,noreferrer");
      return;
    }
    openReserve(`menu_${kind}`);
  };

  return (
    <div
      id="explore-overlay"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen menu"
      aria-hidden={!isOpen}
      className={[
        "fixed inset-0 z-[75] flex flex-col justify-between bg-[#061222] px-4 py-5 text-[#F3EDE2] md:px-6 md:py-5",
        "transition-[transform,visibility] duration-[850ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
        isOpen ? "visible translate-y-0 pointer-events-auto" : "invisible -translate-y-full pointer-events-none",
      ].join(" ")}
    >
      {/* Top row */}
      <div className="flex items-center justify-between">
        <Link href="/" onClick={onClose} aria-label="Signature Cafe — Home">
          <SignatureWordmark variant="compact" tone="light" />
        </Link>
        <CableLink
          ref={closeRef as React.Ref<HTMLElement>}
          tone="light"
          onClick={onClose}
          ariaLabel="Close full-screen menu"
        >
          Close
        </CableLink>
      </div>

      {/* Main split: Large serif links left, hover photo preview right (desktop) */}
      <div className="grid flex-1 grid-cols-1 items-center gap-10 py-8 md:grid-cols-12 md:gap-8">
        <nav aria-label="Primary navigation" className="md:col-span-6">
          <ul className="flex flex-col items-start gap-2 md:gap-3">
            {PRIMARY_LINKS.map((item, idx) => (
              <li
                key={item.href}
                onMouseEnter={() => setActiveIdx(idx)}
                onFocus={() => setActiveIdx(idx)}
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? "translate3d(0,0,0)" : "translate3d(0,18px,0)",
                  transition: `opacity 550ms cubic-bezier(0.16,1,0.3,1) ${180 + idx * 45}ms, transform 550ms cubic-bezier(0.16,1,0.3,1) ${180 + idx * 45}ms`,
                }}
              >
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="group inline-flex items-baseline gap-4 font-display text-[clamp(2.2rem,5vw,4.1rem)] font-light leading-[1.06] text-[#F3EDE2] transition-colors duration-300 hover:text-[#E8A54B]"
                >
                  <span className="font-sans text-[10px] tracking-[0.2em] text-[#7E97A6] group-hover:text-[#E8A54B]">
                    {`0${idx + 1}`}
                  </span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Action links housed cleanly inside full-screen menu */}
          <div className="mt-8 flex flex-wrap items-center gap-7 border-t border-[#F3EDE2]/12 pt-6">
            <CableLink tone="amber" onClick={() => handleAction("reserve")}>
              Reserve
            </CableLink>
            <CableLink tone="light" onClick={() => handleAction("call")}>
              Call
            </CableLink>
            <CableLink tone="light" onClick={() => handleAction("whatsapp")}>
              WhatsApp
            </CableLink>
            <CableLink
              href={SITE.instagramUrl}
              external
              tone="light"
              onClick={() => {
                trackEvent("instagram_click", { source: "explore_overlay" });
                onClose();
              }}
            >
              Instagram
            </CableLink>
          </div>
        </nav>

        {/* Desktop hover image preview */}
        <div className="relative hidden h-[64vh] w-full overflow-hidden bg-[#0A1A30] md:col-span-6 md:block">
          {PRIMARY_LINKS.map((item, idx) => (
            <div
              key={item.href}
              className="absolute inset-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ opacity: idx === activeIdx ? 1 : 0 }}
            >
              <Image
                src={item.preview}
                alt={item.alt}
                fill
                sizes="45vw"
                className="object-cover object-center"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom address + hours */}
      <div className="flex flex-col justify-between gap-2 text-[11px] uppercase tracking-[0.16em] text-[#7E97A6] sm:flex-row sm:items-end">
        <span>{SITE.address.full}</span>
        <span>Open daily · {SITE.hours.display}</span>
      </div>
    </div>
  );
}

export default ExploreOverlay;
