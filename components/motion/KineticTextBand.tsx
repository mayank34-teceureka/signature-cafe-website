"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

export interface KineticTextBandProps {
  topText?: string;
  bottomText?: string;
  tone?: "night" | "cream";
}

/**
 * Dual-axis opposing sideways kinetic typography band.
 * Drifts smoothly on scroll in opposite horizontal directions,
 * keeping calm Noren editorial spacing and zero bounce.
 */
export function KineticTextBand({
  topText = "signature · majnu ka tilla · overlooking the yamuna ·",
  bottomText = "tibetan breakfast · kothey · sushi · wood-fired pizza · fairy lights ·",
  tone = "night",
}: KineticTextBandProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useMotion();
  const [shift, setShift] = useState(0);

  useEffect(() => {
    if (!motionEnabled) {
      setShift(0);
      return;
    }

    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Normalized -1..+1 around viewport center
      const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.85);
      const clamped = Math.max(-1.2, Math.min(1.2, progress));
      setShift(clamped);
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
  }, [motionEnabled]);

  const isNight = tone === "night";
  const bg = isNight ? "bg-[#061222]" : "bg-[#F4EBD9]";
  const border = isNight ? "border-[#F4EBD9]/12" : "border-[#14202E]/12";
  const primaryText = isNight ? "text-[#F4EBD9]/90" : "text-[#14202E]/90";
  const ghostText = isNight ? "text-[#C9A24B]" : "text-[#C9A24B]";

  const topX = motionEnabled ? -shift * 90 : 0;
  const bottomX = motionEnabled ? shift * 75 : 0;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`w-full overflow-hidden border-y ${border} ${bg} py-8 md:py-12 select-none`}
    >
      <div className="flex flex-col gap-3 md:gap-4">
        <div
          className={`whitespace-nowrap font-display text-[clamp(2.2rem,5.2vw,4.8rem)] font-light lowercase leading-[0.98] tracking-[-0.02em] ${primaryText}`}
          style={{
            transform: `translate3d(${topX.toFixed(1)}px, 0, 0)`,
            willChange: motionEnabled ? "transform" : "auto",
          }}
        >
          <span className="inline-block pr-10">{topText}</span>
          <span className="inline-block pr-10">{topText}</span>
          <span className="inline-block pr-10">{topText}</span>
        </div>

        <div
          className={`whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.28em] md:text-[12px] ${ghostText}`}
          style={{
            transform: `translate3d(${bottomX.toFixed(1)}px, 0, 0)`,
            willChange: motionEnabled ? "transform" : "auto",
          }}
        >
          <span className="inline-block pr-12">{bottomText}</span>
          <span className="inline-block pr-12">{bottomText}</span>
          <span className="inline-block pr-12">{bottomText}</span>
          <span className="inline-block pr-12">{bottomText}</span>
        </div>
      </div>
    </div>
  );
}
