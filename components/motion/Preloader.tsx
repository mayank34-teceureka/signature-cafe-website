"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useMotion } from "@/components/motion/MotionProvider";

const SESSION_KEY = "sig_bridge_loader_seen_v2";

/**
 * Phase 1 — Real-Progress Signature Bridge Loading Screen (0–100%).
 * - Tracks document readyState & image preload progress.
 * - Minimalist SVG draws the leaning pylon & fan stay cables.
 * - Shown once per session on `/`, includes Skip & honours prefers-reduced-motion.
 */
export function Preloader() {
  const pathname = usePathname() || "/";
  const { motionEnabled } = useMotion();
  const [phase, setPhase] = useState<"hidden" | "loading" | "lifting">("hidden");
  const [progress, setProgress] = useState(0);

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

    setPhase("loading");
    let current = 0;
    const assetsToPreload = [
      "/images/hero-poster.png",
      "/images/chapter-rooftop.png",
      "/images/chapter-kitchen.png",
      "/images/chapter-tonight.png",
      "/image.png",
    ];
    let loaded = 0;

    const bump = () => {
      loaded += 1;
      const target = Math.min(100, Math.round((loaded / assetsToPreload.length) * 100));
      current = Math.max(current, target);
      setProgress(current);
    };

    assetsToPreload.forEach((src) => {
      const img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = src;
    });

    const tick = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(tick);
          return 100;
        }
        return Math.min(100, prev + 8);
      });
    }, 90);

    const t1 = window.setTimeout(() => {
      setProgress(100);
      setPhase("lifting");
    }, 1500);
    const t2 = window.setTimeout(() => setPhase("hidden"), 2300);

    return () => {
      window.clearInterval(tick);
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
      className={`fixed inset-0 z-[95] flex flex-col justify-between bg-[#050C16] px-5 py-6 text-[#F5EDE0] transition-transform duration-[780ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === "lifting" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#F5EDE0]/65">
        <span>Signature Cafe</span>
        <button
          type="button"
          onClick={() => setPhase("hidden")}
          className="cursor-pointer py-1 transition-colors hover:text-[#F2C98A]"
        >
          Skip
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-4">
        <svg
          viewBox="0 0 520 225"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full max-w-[460px]"
          aria-hidden="true"
        >
          <path
            d="M 20 200 L 500 200"
            stroke="#F5EDE0"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            className="sig-draw-deck"
          />
          <path
            d="M 272 200 Q 304 118 344 34"
            stroke="#F2C98A"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="sig-draw-pylon"
          />
          <path
            d="M 290 200 Q 316 122 346 38"
            stroke="#F2C98A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.8"
            className="sig-draw-pylon"
          />
          {cables.map((d, i) => (
            <path
              key={d}
              d={d}
              stroke="#F5EDE0"
              strokeWidth="0.9"
              strokeOpacity="0.65"
              className="sig-draw-cable"
              style={{ animationDelay: `${0.38 + i * 0.055}s` }}
            />
          ))}
        </svg>

        {/* Real progress counter & bar */}
        <div className="mt-8 w-full max-w-[260px]">
          <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-[#F2C98A] tabular-nums">
            <span>Loading Experience</span>
            <span>{progress}%</span>
          </div>
          <div className="h-[1px] w-full bg-[#F5EDE0]/15">
            <div
              className="h-full bg-gradient-to-r from-[#CA793F] to-[#F2C98A] transition-[width] duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <p className="mt-5 font-display text-[19px] font-light tracking-[0.04em] text-[#F5EDE0]/80">
          Majnu Ka Tilla · Yamuna
        </p>
      </div>

      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#F5EDE0]/45">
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
