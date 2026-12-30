"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/content/site";
import { trackEvent } from "@/lib/analytics";
import { LiquidGlassSurface } from "@/components/ui/liquid-glass/LiquidGlassSurface";
import { useReserve } from "@/components/integrations/ReserveProvider";

/**
 * Mobile-only sticky bottom action bar (`md:hidden`).
 * Appears only AFTER scrolling past the hero so it never crowds the first viewport.
 * 4 equal >=44px touch targets: Menu | Call | WhatsApp | Directions.
 */
export function StickyMobileBar() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const isMenuRoute = pathname === "/menu" || pathname.startsWith("/menu/");
  const [visible, setVisible] = useState(false);
  const { openReserve } = useReserve();

  useEffect(() => {
    if (typeof window === "undefined" || isMenuRoute) {
      setVisible(false);
      return;
    }

    const evaluate = () => {
      const threshold = isHome ? Math.max(420, window.innerHeight * 0.72) : 140;
      setVisible(window.scrollY > threshold);
    };

    evaluate();
    window.addEventListener("scroll", evaluate, { passive: true });
    window.addEventListener("resize", evaluate, { passive: true });
    return () => {
      window.removeEventListener("scroll", evaluate);
      window.removeEventListener("resize", evaluate);
    };
  }, [isHome, isMenuRoute]);

  if (isMenuRoute) return null;

  const itemClass =
    "flex min-h-[48px] w-full flex-col items-center justify-center rounded-none font-mono text-[10px] uppercase tracking-[0.14em] text-cream/90 transition-colors active:bg-cream/10 active:text-gold focus-visible:outline-1 focus-visible:outline-gold focus-visible:outline-offset-[-2px]";

  return (
    <nav
      aria-label="Quick actions"
      className={[
        "fixed right-0 bottom-0 left-0 z-40 md:hidden",
        "transition-transform duration-300 ease-out will-change-transform",
        visible ? "translate-y-0" : "translate-y-full pointer-events-none",
      ].join(" ")}
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      inert={!visible || undefined}
    >
      <LiquidGlassSurface
        active={visible}
        intensity="medium"
        borderSides="top"
        className="w-full bg-night-deep/90"
      >
        <div className="grid w-full grid-cols-4 divide-x divide-cream/12">
          <Link
            href="/menu"
            className={[
              itemClass,
              pathname === "/menu" || pathname.startsWith("/menu/")
                ? "text-gold"
                : "",
            ].join(" ")}
            onClick={() =>
              trackEvent("menu_view", { source: "sticky_mobile_bar" })
            }
          >
            Menu
          </Link>

          {SITE.isPhoneConfirmed && SITE.phoneHref ? (
            <a
              href={SITE.phoneHref}
              className={itemClass}
              onClick={() =>
                trackEvent("call_click", {
                  source: "sticky_mobile_bar",
                  confirmed: true,
                })
              }
            >
              Call
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                trackEvent("call_click", {
                  source: "sticky_mobile_bar",
                  confirmed: false,
                });
                openReserve("sticky_mobile_bar");
              }}
              className={itemClass}
            >
              Call
            </button>
          )}

          {SITE.isPhoneConfirmed && SITE.whatsappHref ? (
            <a
              href={SITE.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
              onClick={() =>
                trackEvent("whatsapp_click", {
                  source: "sticky_mobile_bar",
                  confirmed: true,
                })
              }
            >
              WhatsApp
            </a>
          ) : (
            <Link
              href="/visit#contact"
              className={itemClass}
              onClick={() =>
                trackEvent("whatsapp_click", {
                  source: "sticky_mobile_bar",
                  confirmed: false,
                })
              }
            >
              WhatsApp
            </Link>
          )}

          <a
            href={SITE.address.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${itemClass} text-gold`}
            onClick={() =>
              trackEvent("directions_click", { source: "sticky_mobile_bar" })
            }
          >
            Directions
          </a>
        </div>
      </LiquidGlassSurface>
    </nav>
  );
}

export default StickyMobileBar;
