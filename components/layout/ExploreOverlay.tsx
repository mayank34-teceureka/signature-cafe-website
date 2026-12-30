"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { SITE } from "@/content/site";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { trackEvent } from "@/lib/analytics";
import { BracketLink } from "@/components/ui/BracketLink";
import { SignatureWordmark } from "@/components/ui/SignatureWordmark";

export interface ExploreOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Noren Guide §2 — Full-viewport dark curtain navigation overlay.
 * - Drops from top: translateY(-100%) -> 0, ~1.0s, power3.inOut.
 * - Zero imagery, zero icons, zero large type.
 * - Two loose centred mono uppercase groups (~55px rhythm, larger gap between groups):
 *     Group 1 (pages):   Home, The Rooftop, Menu, Gallery, Visit
 *     Group 2 (actions): Reserve, Call, WhatsApp, Instagram
 * - Corners: real logo top-left, [ Close ] top-right, address bottom-left, hours bottom-right.
 */
export function ExploreOverlay({
  isOpen,
  onClose,
  triggerRef,
}: ExploreOverlayProps) {
  const { openReserve } = useReserve();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 120);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      triggerRef?.current?.focus();
    };
  }, [isOpen, onClose, triggerRef]);

  const pageLinks = [
    { label: "Home", href: "/" },
    { label: "The Rooftop", href: "/the-rooftop" },
    { label: "The Kitchen", href: "/the-kitchen" },
    { label: "Tonight", href: "/tonight" },
    { label: "Gallery", href: "/gallery" },
    { label: "Visit", href: "/visit" },
  ];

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
    openReserve(`explore_overlay_${kind}`);
  };

  return (
    <div
      id="explore-overlay"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      aria-hidden={!isOpen}
      className={[
        "fixed inset-0 z-[70] flex flex-col justify-between bg-[#013668] px-4 py-5 text-[#F4EBD9] md:px-5 md:py-5",
        "transition-[transform,visibility] duration-[950ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform",
        isOpen
          ? "translate-y-0 visible pointer-events-auto"
          : "-translate-y-full invisible pointer-events-none",
      ].join(" ")}
    >
      {/* Top corners: real logo + [ Close ] */}
      <div className="flex items-center justify-between">
        <Link href="/" onClick={onClose} aria-label={`${SITE.name} — Home`}>
          <SignatureWordmark variant="compact" tone="light" />
        </Link>

        <BracketLink
          ref={closeBtnRef as React.Ref<HTMLElement>}
          tone="light"
          onClick={onClose}
          ariaLabel="Close navigation menu"
        >
          Close
        </BracketLink>
      </div>

      {/* Two loose centred mono uppercase groups */}
      <nav
        aria-label="Primary navigation"
        className="flex flex-1 flex-col items-center justify-center gap-8 overflow-y-auto py-4 md:gap-12"
      >
        {/* Group 1: Pages */}
        <ul className="flex flex-col items-center gap-2 md:gap-3">
          {pageLinks.map((item, idx) => (
            <li
              key={item.href}
              style={{
                opacity: isOpen ? 1 : 0,
                transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 14px, 0)",
                transitionProperty: "opacity, transform",
                transitionDuration: "600ms",
                transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                transitionDelay: isOpen ? `${320 + idx * 55}ms` : "0ms",
              }}
            >
              <BracketLink href={item.href} onClick={onClose} tone="light">
                {item.label}
              </BracketLink>
            </li>
          ))}
        </ul>

        {/* Group 2: Actions */}
        <ul className="flex flex-col items-center gap-2 md:gap-3">
          {[
            { label: "Menu", node: <BracketLink href="/menu" onClick={onClose} tone="gold">Menu</BracketLink> },
            { label: "Reserve", node: <BracketLink onClick={() => handleAction("reserve")} tone="light">Reserve</BracketLink> },
            { label: "Call", node: <BracketLink onClick={() => handleAction("call")} tone="light">Call</BracketLink> },
            { label: "WhatsApp", node: <BracketLink onClick={() => handleAction("whatsapp")} tone="light">WhatsApp</BracketLink> },
            {
              label: "Instagram",
              node: (
                <BracketLink
                  href={SITE.instagramUrl}
                  external
                  onClick={() => {
                    trackEvent("instagram_click", { source: "explore_overlay" });
                    onClose();
                  }}
                  tone="light"
                >
                  Instagram
                </BracketLink>
              ),
            },
          ].map((item, idx) => (
            <li
              key={item.label}
              style={{
                opacity: isOpen ? 1 : 0,
                transform: isOpen ? "translate3d(0, 0, 0)" : "translate3d(0, 14px, 0)",
                transitionProperty: "opacity, transform",
                transitionDuration: "600ms",
                transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                transitionDelay: isOpen ? `${650 + idx * 55}ms` : "0ms",
              }}
            >
              {item.node}
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom corners: Address left, Hours / phone right */}
      <div className="flex items-end justify-between gap-4 font-mono text-[10px] uppercase leading-[1.6] tracking-[0.2em] text-[#F4EBD9]/75 md:text-[11px]">
        <div>
          <p>{SITE.address.line1}</p>
          <p>{SITE.address.line2}</p>
        </div>
        <div className="text-right">
          <p>{SITE.hours.display}</p>
          <p>{SITE.instagramHandle}</p>
        </div>
      </div>
    </div>
  );
}

export default ExploreOverlay;
