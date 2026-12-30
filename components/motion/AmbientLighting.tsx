"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Continuing bridge-cable scroll-progress line along the top viewport edge
 * plus whisper-soft archival grain across the entire site.
 */
export function AmbientLighting() {
  const pathname = usePathname() || "/";
  const isMenuRoute = pathname === "/menu" || pathname.startsWith("/menu/");
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isMenuRoute) return;
    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isMenuRoute, pathname]);

  if (isMenuRoute) return null;

  return (
    <>
      {/* Continuing thin bridge-cable scroll-progress line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[85] h-[2px] bg-[#F3EDE2]/10"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-[#E8A54B]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Subtle archival film grain */}
      <div
        aria-hidden="true"
        className="sig-film-grain pointer-events-none fixed inset-0 z-[60]"
      />
    </>
  );
}

export default AmbientLighting;
