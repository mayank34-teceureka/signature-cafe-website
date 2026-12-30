"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useMotion } from "@/components/motion/MotionProvider";

/**
 * Exact Noren Senigallia entrance preloader curtain elevated with:
 * - Subtle warm gold halo softly illuminating the real Signature Cafe logo
 * - Hairline gold progress sweep across the bottom edge
 * - Smooth vertical curtain lift upward revealing the plain blue hero
 */
export function Preloader() {
  const pathname = usePathname() || "/";
  const { motionEnabled } = useMotion();
  const [phase, setPhase] = useState<"visible" | "lifting" | "done">("visible");

  useEffect(() => {
    if (pathname !== "/" || !motionEnabled) {
      setPhase("done");
      return;
    }

    const t1 = window.setTimeout(() => setPhase("lifting"), 1020);
    const t2 = window.setTimeout(() => setPhase("done"), 1950);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname, motionEnabled]);

  if (pathname !== "/" || phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden bg-[#013668] px-4 py-6 transition-transform duration-[920ms] ease-[cubic-bezier(0.76,0,0.24,1)] md:px-6 md:py-7 ${
        phase === "lifting" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      {/* Whisper-soft warm ambient halo centered behind logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[55vh] w-[55vh] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(circle, rgba(201,162,75,0.18) 0%, rgba(244,235,217,0.05) 38%, rgba(1,54,104,0) 70%)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4EBD9]/65">
        <span>{"// SIGNATURE CAFE"}</span>
        <button
          type="button"
          onClick={() => setPhase("done")}
          className="cursor-pointer hover:text-[#C9A24B]"
        >
          [ SKIP ]
        </button>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center">
        <div className="overflow-hidden">
          <Image
            src="/images/signature-cafe-logo-white.png"
            alt="Signature Cafe"
            width={652}
            height={389}
            priority
            className="h-auto w-[clamp(14rem,30vw,24rem)] animate-[logoWipe_880ms_cubic-bezier(0.16,1,0.3,1)_forwards]"
          />
        </div>
      </div>

      <div className="relative z-10 space-y-3">
        {/* Hairline gold loading progress sweep */}
        <div className="h-px w-full overflow-hidden bg-[#F4EBD9]/12">
          <div className="h-full w-full origin-left bg-[#C9A24B] animate-[sigPreloadBar_980ms_cubic-bezier(0.16,1,0.3,1)_forwards]" />
        </div>
        <div className="flex items-end justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4EBD9]/65">
          <span>MAJNU KA TILLA · DELHI</span>
          <span>ROOFTOP · YAMUNA</span>
        </div>
      </div>

      <style jsx>{`
        @keyframes logoWipe {
          0% {
            opacity: 0;
            transform: translate3d(-26px, 0, 0);
            clip-path: inset(0 100% 0 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
            clip-path: inset(0 0 0 0);
          }
        }
        @keyframes sigPreloadBar {
          0% {
            transform: scaleX(0);
          }
          100% {
            transform: scaleX(1);
          }
        }
      `}</style>
    </div>
  );
}

export default Preloader;
