"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/content/site";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { BracketLink } from "@/components/ui/BracketLink";
import { SignatureWordmark } from "@/components/ui/SignatureWordmark";
import { ExploreOverlay } from "@/components/layout/ExploreOverlay";

/**
 * Persistent Fixed Header.
 * - Left:   [ Explore ] trigger opening the full-viewport ExploreOverlay.
 * - Centre: Compact Signature Cafe wordmark linking to `/` (hidden over the
 *           plain blue hero on `/` and on ultra-narrow viewports < 420px).
 * - Right:  ORDER outline pill (sm+ -> /menu) + RESERVE warm gold pill
 *           (always visible -> ReserveProvider.openReserve("header_pill")).
 * - Transparent with no border over the `/` hero (`y < vh * 0.72`), smoothly
 *   transitioning to translucent night-blue + blur + hairline border past the
 *   hero and on all inner routes.
 * - Hides smoothly on scroll-down, returns on scroll-up; never hides while
 *   ExploreOverlay or ReserveSheet is open.
 */
export function Header() {
  const pathname = usePathname() || "/";
  const isHomeRoute = pathname === "/";
  const { isOpen: reserveOpen, openReserve } = useReserve();

  const [pastHero, setPastHero] = useState(!isHomeRoute);
  const [isHidden, setIsHidden] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const exploreBtnRef = useRef<HTMLButtonElement>(null);

  const showBar = !isHomeRoute || pastHero;

  const handleCloseExplore = useCallback(() => {
    setExploreOpen(false);
  }, []);

  useEffect(() => {
    setExploreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (exploreOpen || reserveOpen) {
      setIsHidden(false);
    }
  }, [exploreOpen, reserveOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updatePastHero = (y: number) => {
      setPastHero(!isHomeRoute || y >= window.innerHeight * 0.72);
    };

    lastScrollY.current = window.scrollY;
    updatePastHero(window.scrollY);

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastScrollY.current;

        updatePastHero(y);

        if (exploreOpen || reserveOpen || y < 80) {
          setIsHidden(false);
        } else if (delta > 6 && y > 140) {
          setIsHidden(true);
        } else if (delta < -6) {
          setIsHidden(false);
        }

        lastScrollY.current = y;
        ticking.current = false;
      });
    };

    const onResize = () => {
      updatePastHero(window.scrollY);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [exploreOpen, reserveOpen, isHomeRoute]);

  return (
    <>
      <header
        className={[
          "fixed top-0 right-0 left-0 z-50 border-b",
          "transition-[transform,background-color,border-color,backdrop-filter] duration-[350ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform",
          isHidden && !exploreOpen && !reserveOpen
            ? "-translate-y-full"
            : "translate-y-0",
          showBar
            ? "bg-[#013668]/82 backdrop-blur-md border-[#F4EBD9]/12"
            : "bg-transparent border-transparent",
        ].join(" ")}
        onFocusCapture={() => setIsHidden(false)}
      >
        <div className="relative mx-auto flex h-[64px] w-full items-center justify-between px-4 md:h-[72px] md:px-6">
          {/* Left: [ Explore ] trigger */}
          <BracketLink
            ref={exploreBtnRef as React.Ref<HTMLElement>}
            tone="light"
            onClick={() => setExploreOpen(true)}
            ariaLabel="Open navigation menu"
            ariaExpanded={exploreOpen}
            ariaControls="explore-overlay"
            testId="header-explore-trigger"
          >
            Explore
          </BracketLink>

          {/* Centre: compact real logo (hidden over plain blue hero & < 420px phones) */}
          <Link
            href="/"
            aria-label={`${SITE.name} — Home`}
            tabIndex={showBar ? 0 : -1}
            data-cursor="link"
            className={[
              "hidden min-[420px]:inline-flex min-[420px]:absolute min-[420px]:left-1/2 min-[420px]:-translate-x-1/2",
              "min-h-[44px] items-center transition-opacity duration-300",
              "focus-visible:outline-1 focus-visible:outline-gold focus-visible:outline-offset-2",
              showBar
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none",
            ].join(" ")}
          >
            <SignatureWordmark variant="compact" tone="light" />
          </Link>

          {/* Right: ORDER (sm+) & RESERVE (all viewports) pill buttons */}
          <div className="flex items-center gap-2 md:gap-2.5">
            <Link
              href="/menu"
              data-cursor="link"
              data-testid="header-order-pill"
              style={{ borderRadius: "9999px" }}
              className={[
                "relative hidden sm:inline-flex min-h-[38px] items-center justify-center whitespace-nowrap px-4 md:px-5",
                "border border-[#F4EBD9]/45 bg-transparent text-[#F4EBD9]",
                "font-mono text-[10px] uppercase leading-none tracking-[0.18em]",
                "transition-colors duration-200 ease-out hover:border-[#C9A24B] hover:text-[#C9A24B]",
                "after:absolute after:inset-x-0 after:-inset-y-[3px] after:content-['']",
                "focus-visible:outline-1 focus-visible:outline-gold focus-visible:outline-offset-2",
              ].join(" ")}
            >
              Order
            </Link>

            <button
              type="button"
              onClick={() => openReserve("header_pill")}
              data-cursor="link"
              data-testid="header-reserve-pill"
              style={{ borderRadius: "9999px" }}
              className={[
                "relative inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap px-4 md:px-5",
                "bg-gradient-to-b from-[#DFC072] to-[#B8903A] text-[#050A1F] font-medium",
                "font-mono text-[10px] uppercase leading-none tracking-[0.18em]",
                "transition-[filter,transform] duration-200 ease-out hover:brightness-105 active:scale-[0.98]",
                "after:absolute after:inset-x-0 after:-inset-y-[3px] after:content-['']",
                "focus-visible:outline-1 focus-visible:outline-gold focus-visible:outline-offset-2",
              ].join(" ")}
            >
              Reserve
            </button>
          </div>
        </div>
      </header>

      <ExploreOverlay
        isOpen={exploreOpen}
        onClose={handleCloseExplore}
        triggerRef={exploreBtnRef}
      />
    </>
  );
}

export default Header;
