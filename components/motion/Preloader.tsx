"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useMotion } from "@/components/motion/MotionProvider";

const SESSION_KEY = "sig_bridge_loader_seen_v1";

/**
 * Iconic Moment #1 — The Signature Bridge Line Loader.
 * - Original minimalist SVG drawing the leaning pylon & fan stay cables in < 1.8s.
 * - Shown ONCE per session on `/`, never on `/menu`.
 * - Includes Skip button & honours prefers-reduced-motion.
 */
export function Preloader() {
  const pathname = usePathname() || "/";
  const { motionEnabled } = useMotion();
  const [phase, setPhase] = useState<"hidden" | "drawing" | "lifting">("hidden");

  useEffect(() => {
    if (pathname !== "/" || !motionEnabled) {
      setPhase("hidden");
      return;
    }

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        setPhase("hidden");
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }

    setPhase("drawing");
    const t1 = window.setTimeout(() => setPhase("lifting"), 1450);
    const t2 = window.setTimeout(() => setPhase("hidden"), 2250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, motionEnabled]);

  if (phase === "hidden") return null;

  const cables = [
    "M 340 44 L 82 200",
    "M 332 62 L 116 200",
    "M 324 80 L 148 200",
    "M 316 98 L 180 200",
    "M 308 116 L 210 200",
    "M 300 134 L 240 200",
    "M 348 56 L 414 200",
    "M 338 86 L 444 200",
    "M 328 118 L 474 200",
  ];

  return (
    <div
      role="status"
      aria-label="Loading Signature Cafe Delhi"
      className={`fixed inset-0 z-[95] flex flex-col justify-between bg-[#061222] px-5 py-6 text-[#F3EDE2] transition-transform duration-[780ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === "lifting" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#F3EDE2]/65">
        <span>Signature Cafe</span>
        <button
          type="button"
          onClick={() => setPhase("hidden")}
          className="cursor-pointer py-1 transition-colors hover:text-[#E8A54B]"
        >
          Skip
        </button>
      </div>

      {/* Original Signature Bridge leaning pylon + cables SVG drawing itself */}
      <div className="flex flex-1 flex-col items-center justify-center px-4">
        <svg
          viewBox="0 0 520 225"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full max-w-[460px]"
          aria-hidden="true"
        >
          {/* Bridge road deck */}
          <path
            d="M 20 200 L 500 200"
            stroke="#F3EDE2"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            className="sig-draw-deck"
          />
          {/* Iconic leaning twin bow pylon */}
          <path
            d="M 272 200 Q 304 118 344 34"
            stroke="#E8A54B"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="sig-draw-pylon"
          />
          <path
            d="M 290 200 Q 316 122 346 38"
            stroke="#E8A54B"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.8"
            className="sig-draw-pylon"
          />
          {/* Stay cables fanning outward */}
          {cables.map((d, i) => (
            <path
              key={d}
              d={d}
              stroke="#F3EDE2"
              strokeWidth="0.9"
              strokeOpacity="0.65"
              className="sig-draw-cable"
              style={{ animationDelay: `${0.38 + i * 0.055}s` }}
            />
          ))}
        </svg>

        <p className="mt-6 font-display text-[19px] font-light tracking-[0.04em] text-[#F3EDE2]/85">
          Majnu Ka Tilla · Yamuna
        </p>
      </div>

      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#F3EDE2]/45">
        <span>28.7028° N</span>
        <span>77.2288° E</span>
      </div>

      <style jsx>{`
        .sig-draw-deck {
          stroke-dasharray: 480;
          stroke-dashoffset: 480;
          animation: drawPath 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .sig-draw-pylon {
          stroke-dasharray: 240;
          stroke-dashoffset: 240;
          animation: drawPath 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards;
        }
        .sig-draw-cable {
          stroke-dasharray: 320;
          stroke-dashoffset: 320;
          animation: drawPath 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes drawPath {
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}

export default Preloader;
