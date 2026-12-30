"use client";

import { MARQUEE_ITEMS } from "@/content/site";

export function MarqueeStrip() {
  const trackText = `${MARQUEE_ITEMS.join(" · ")} ·`;

  return (
    <div
      role="region"
      aria-label="Cafe highlights"
      className="group relative w-full overflow-hidden border-y border-[#14202E]/15 bg-[#0B1D33] py-3.5 text-[#F4EBD9]"
    >
      <div className="flex w-max whitespace-nowrap [animation:sc-marquee_40s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:[animation:none]">
        {[0, 1, 2, 3].map((copy) => (
          <span
            key={copy}
            aria-hidden={copy > 0}
            className="shrink-0 pr-6 font-mono text-[11px] uppercase tracking-[0.28em] text-[#F4EBD9]/85"
          >
            {trackText}
          </span>
        ))}
      </div>
      <style jsx>{`
        @keyframes sc-marquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-25%, 0, 0);
          }
        }
      `}</style>
    </div>
  );
}
