"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { SITE } from "@/content/site";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { trackEvent } from "@/lib/analytics";
import { SignatureWordmark } from "@/components/ui/SignatureWordmark";

export interface ExploreOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Exact Noren Senigallia Explore Pop-Up Overlay:
 * - Full-viewport solid #061222 dark curtain dropping from top (translateY -100% -> 0, power3.inOut)
 * - ZERO imagery, ZERO large display links — pure calm editorial restraint!
 * - Tiny centred uppercase links in TWO distinct loose groups separated by generous gap:
 *     Upper group (Actions): ( ORDER / MENU ), ( RESERVE A TABLE ), ( CALL ), ( WHATSAPP )
 *     Lower group (OUR STORY): ( HOME ), ( THE ROOFTOP ), ( THE KITCHEN ), ( TONIGHT ), ( GALLERY ), ( VISIT )
 * - Compact logo top-left, [ CLOSE ] top-right, 2-line address bottom-left, 2-line hours + Instagram bottom-right.
 */
export function ExploreOverlay({ isOpen, onClose, triggerRef }: ExploreOverlayProps) {
  const { openReserve } = useReserve();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 140);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const els = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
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

  const linkCls =
    "group inline-flex min-h-[38px] items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#F3EDE2]/90 transition-colors duration-250 hover:text-[#E8A54B] cursor-pointer";

  const bracket = (label: string, toneAmber = false) => (
    <>
      <span
        aria-hidden="true"
        className="text-[#F3EDE2]/40 transition-transform duration-250 group-hover:translate-x-[3px] group-hover:text-[#E8A54B]"
      >
        (
      </span>
      <span className={toneAmber ? "text-[#E8A54B]" : ""}>{label}</span>
      <span
        aria-hidden="true"
        className="text-[#F3EDE2]/40 transition-transform duration-250 group-hover:-translate-x-[3px] group-hover:text-[#E8A54B]"
      >
        )
      </span>
    </>
  );

  const upperActions = [
    {
      label: "Menu",
      node: (
        <Link href="/menu" onClick={onClose} className={linkCls}>
          {bracket("Order / Menu", true)}
        </Link>
      ),
    },
    {
      label: "Reserve",
      node: (
        <button type="button" onClick={() => handleAction("reserve")} className={linkCls}>
          {bracket("Reserve a Table")}
        </button>
      ),
    },
    {
      label: "Call",
      node: (
        <button type="button" onClick={() => handleAction("call")} className={linkCls}>
          {bracket("Call")}
        </button>
      ),
    },
    {
      label: "WhatsApp",
      node: (
        <button type="button" onClick={() => handleAction("whatsapp")} className={linkCls}>
          {bracket("WhatsApp")}
        </button>
      ),
    },
  ];

  const storyLinks = [
    { label: "Home", href: "/" },
    { label: "The Rooftop", href: "/the-rooftop" },
    { label: "The Kitchen", href: "/the-kitchen" },
    { label: "Tonight", href: "/tonight" },
    { label: "Gallery", href: "/gallery" },
    { label: "Visit", href: "/visit" },
  ];

  return (
    <div
      id="explore-overlay"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Explore Signature Cafe Delhi"
      aria-hidden={!isOpen}
      className={[
        "fixed inset-0 z-[75] flex flex-col justify-between bg-[#061222] px-4 py-5 text-[#F3EDE2] sm:px-6",
        "transition-[transform,visibility] duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
        isOpen ? "visible translate-y-0 pointer-events-auto" : "invisible -translate-y-full pointer-events-none",
      ].join(" ")}
    >
      {/* Top Corners: Logo left, ( Close ) right */}
      <div className="flex items-center justify-between">
        <Link href="/" onClick={onClose} aria-label="Signature Cafe — Home">
          <SignatureWordmark variant="compact" tone="light" />
        </Link>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close explore menu"
          className={linkCls}
        >
          {bracket("Close")}
        </button>
      </div>

      {/* Exact Noren Two Centered Loose Mono Groups */}
      <nav
        aria-label="Primary navigation"
        className="flex flex-1 flex-col items-center justify-center gap-12 overflow-y-auto py-4 sm:gap-16"
      >
        {/* Upper Group: Actions */}
        <div className="flex flex-col items-center gap-2 sm:gap-3">
          <span className="mb-1 text-[10px] uppercase tracking-[0.26em] text-[#7E97A6]">
            Majnu Ka Tilla · Delhi
          </span>
          <ul className="flex flex-col items-center gap-1.5 sm:gap-2">
            {upperActions.map((item, idx) => (
              <li
                key={item.label}
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? "translate3d(0,0,0)" : "translate3d(0,16px,0)",
                  transition: `opacity 560ms cubic-bezier(0.16,1,0.3,1) ${300 + idx * 55}ms, transform 560ms cubic-bezier(0.16,1,0.3,1) ${300 + idx * 55}ms`,
                }}
              >
                {item.node}
              </li>
            ))}
          </ul>
        </div>

        {/* Lower Group: OUR STORY + Pages */}
        <div className="flex flex-col items-center gap-2 sm:gap-3">
          <span className="mb-1 text-[10px] uppercase tracking-[0.26em] text-[#E8A54B]">
            Our Story
          </span>
          <ul className="flex flex-col items-center gap-1.5 sm:gap-2">
            {storyLinks.map((item, idx) => (
              <li
                key={item.href}
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? "translate3d(0,0,0)" : "translate3d(0,16px,0)",
                  transition: `opacity 560ms cubic-bezier(0.16,1,0.3,1) ${520 + idx * 50}ms, transform 560ms cubic-bezier(0.16,1,0.3,1) ${520 + idx * 50}ms`,
                }}
              >
                <Link href={item.href} onClick={onClose} className={linkCls}>
                  {bracket(item.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Bottom Corners: Exact 2-line Noren meta */}
      <div className="flex items-end justify-between gap-4 text-[10px] uppercase leading-[1.65] tracking-[0.18em] text-[#7E97A6] sm:text-[11px]">
        <div>
          <p>{SITE.address.line1}</p>
          <p>{SITE.address.line2}</p>
        </div>
        <div className="text-right">
          <p>{SITE.hours.display}</p>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackEvent("instagram_click", { source: "explore_overlay" });
              onClose();
            }}
            className="transition-colors hover:text-[#E8A54B]"
          >
            {SITE.instagramHandle}
          </a>
        </div>
      </div>
    </div>
  );
}

export default ExploreOverlay;
