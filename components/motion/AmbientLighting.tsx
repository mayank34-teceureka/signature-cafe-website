"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMotion } from "@/components/motion/MotionProvider";

/**
 * Quiet-luxury ambient soft lighting layer:
 * 1. Whisper-soft champagne-gold candle halo gliding smoothly behind the
 *    desktop pointer (`mix-blend-screen`, pointer-events-none).
 * 2. Subtle archival film grain overlay giving flat #013668 & #F4EBD9 tactile
 *    print-paper depth without visual clutter.
 * 3. Ultra-thin 1px gold scroll-progress hairline along the very top viewport edge.
 *
 * Strictly compositor-only (transform / opacity). Off on touch / reduced motion.
 */
export function AmbientLighting() {
  const pathname = usePathname() || "/";
  const isMenuRoute = pathname === "/menu" || pathname.startsWith("/menu/");
  const { motionEnabled } = useMotion();

  const glowRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({ x: -400, y: -400 });
  const currentRef = useRef({ x: -400, y: -400 });
  const [desktopPointer, setDesktopPointer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !motionEnabled || isMenuRoute) {
      setDesktopPointer(false);
      return;
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setDesktopPointer(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, [motionEnabled, isMenuRoute]);

  // Smooth lerped soft candle-lantern halo following pointer
  useEffect(() => {
    if (!desktopPointer) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
    };

    const tick = () => {
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.085;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.085;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentRef.current.x.toFixed(1)}px, ${currentRef.current.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [desktopPointer]);

  // Whisper-thin 1px gold scroll-progress hairline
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
      {/* 1px warm gold reading-progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[1px] bg-[#F4EBD9]/8"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-[#C9A24B]/80"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Soft diffused champagne-gold cursor lantern (desktop pointer only) */}
      {desktopPointer && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[35] h-[540px] w-[540px] will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(201,162,75,0.11) 0%, rgba(244,235,217,0.045) 34%, rgba(201,162,75,0) 68%)",
            mixBlendMode: "screen",
            transform: "translate3d(-400px, -400px, 0) translate(-50%, -50%)",
          }}
        />
      )}

      {/* Subtle archival film grain texture across the whole viewport */}
      <div
        aria-hidden="true"
        className="sig-film-grain pointer-events-none fixed inset-0 z-[60]"
      />
    </>
  );
}

export default AmbientLighting;
