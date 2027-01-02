"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/content/site";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";
import { SignatureWordmark } from "@/components/ui/SignatureWordmark";
import { ExploreOverlay } from "@/components/layout/ExploreOverlay";
import { LiquidGlassSurface } from "@/components/ui/liquid-glass/LiquidGlassSurface";

/**
 * Clean Minimal Header (redesign spec):
 * - Logo left, ONE "Explore" button + ONE slightly magnetic "Reserve" button right.
 * - Order, Call, and WhatsApp live inside the full-screen menu overlay.
 * - Translucent night-navy after scrolling past the hero; hides on scroll-down, returns on scroll-up.
 */
export function Header() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const { openReserve, isOpen: reserveOpen } = useReserve();
  const { motionEnabled } = useMotion();

  const [scrolled, setScrolled] = useState(!isHome);
  const [hidden, setHidden] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mag, setMag] = useState({ x: 0, y: 0 });

  const lastY = useRef(0);
  const exploreRef = useRef<HTMLButtonElement>(null);

  const closeExplore = useCallback(() => setExploreOpen(false), []);

  useEffect(() => {
    setExploreOpen(false);
  }, [pathname]);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setScrolled(!isHome || y > window.innerHeight * 0.55);
      const delta = y - lastY.current;
      if (exploreOpen || reserveOpen || y < 80) {
        setHidden(false);
      } else if (delta > 6 && y > 160) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      lastY.current = y;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [isHome, exploreOpen, reserveOpen]);

  const onMagMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!motionEnabled || window.innerWidth < 768) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
    setMag({ x: Math.max(-7, Math.min(7, dx)), y: Math.max(-5, Math.min(5, dy)) });
  };

  return (
    <>
      <header
        className={[
          "fixed inset-x-0 top-0 z-50 transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]",
          hidden && !exploreOpen && !reserveOpen ? "-translate-y-full" : "translate-y-0",
        ].join(" ")}
        onFocusCapture={() => setHidden(false)}
      >
        <LiquidGlassSurface
          active={scrolled}
          intensity="medium"
          borderSides="bottom"
          className={scrolled ? "" : "bg-gradient-to-b from-[#061222]/60 to-transparent"}
        >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-300 ${
            scrolled ? "bg-[#F3EDE2]/18 opacity-100" : "opacity-0"
          }`}
        />
        <div className="mx-auto flex h-[64px] w-full items-center justify-between px-5 md:h-[76px] md:px-6">
          {/* Logo Left — hides softly over Beat 1 hero on `/` so only ONE monumental logo shows */}
          <Link
            href="/"
            aria-label={`${SITE.name} — Home`}
            aria-hidden={isHome && !scrolled && !exploreOpen}
            tabIndex={isHome && !scrolled && !exploreOpen ? -1 : 0}
            className={[
              "inline-flex min-h-[44px] items-center transition-opacity duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]",
              isHome && !scrolled && !exploreOpen
                ? "pointer-events-none opacity-0"
                : "opacity-100",
            ].join(" ")}
          >
            <SignatureWordmark variant="compact" tone="light" />
          </Link>

          {/* Right: ONE Explore button + ONE slightly magnetic Reserve button */}
          <div className="flex shrink-0 items-center gap-5 sm:gap-6 md:gap-8">
            <CableLink
              ref={exploreRef as React.Ref<HTMLElement>}
              tone="light"
              onClick={() => setExploreOpen(true)}
              ariaLabel="Open full-screen menu"
              className="shrink-0 whitespace-nowrap active:scale-[0.97] transition-transform"
            >
              Explore
            </CableLink>

            <button
              type="button"
              onClick={() => openReserve("header_reserve")}
              onMouseMove={onMagMove}
              onMouseLeave={() => setMag({ x: 0, y: 0 })}
              style={{
                transform:
                  motionEnabled && (mag.x !== 0 || mag.y !== 0)
                    ? `translate3d(${mag.x}px, ${mag.y}px, 0)`
                    : undefined,
              }}
              className="cable-link shrink-0 whitespace-nowrap cursor-pointer text-[#E8A54B] transition-colors duration-200 hover:text-[#F3EDE2] active:scale-[0.97]"
            >
              Reserve
            </button>
          </div>
        </div>
        </LiquidGlassSurface>
      </header>

      <ExploreOverlay isOpen={exploreOpen} onClose={closeExplore} triggerRef={exploreRef} />
    </>
  );
}

export default Header;
