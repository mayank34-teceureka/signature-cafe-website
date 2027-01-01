"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

const ESSENCE_TEXT =
  "A slow rooftop above the Yamuna in Majnu Ka Tilla. Tibetan breakfast and espresso in morning light, kothey momos and sushi across the afternoon, warm cheese fondue as the Signature Bridge lights up outside.";

const WORDS = ESSENCE_TEXT.split(" ");

interface LiveDelhiStatus {
  isOpen: boolean;
  label: string;
  timeIST: string;
}

function readDelhiStatus(): LiveDelhiStatus {
  try {
    const now = new Date();
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      hour12: false,
    }).format(now);
    const timeIST = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(now);
    const hour = Number(hourStr) % 24;
    if (hour >= 8 && hour < 12) return { isOpen: true, label: "Morning brew · Open now", timeIST };
    if (hour >= 12 && hour < 16) return { isOpen: true, label: "Afternoon kitchen · Open now", timeIST };
    if (hour >= 16 && hour < 19) return { isOpen: true, label: "Golden hour · Open now", timeIST };
    if (hour >= 19 && hour < 22) return { isOpen: true, label: "Fairy lights on · Open till 10 PM", timeIST };
    return { isOpen: false, label: "Opens daily at 8:00 AM", timeIST };
  } catch {
    return { isOpen: true, label: "Open daily 8:00 AM – 10:00 PM", timeIST: "" };
  }
}

/**
 * Essence Manifesto — 60fps direct-DOM scroll brightening:
 * - Zero React re-renders while scrolling on phones.
 * - Live Delhi IST kitchen status line above the manifesto (authentic restaurant pulse).
 */
export function EssenceScroll() {
  const ref = useRef<HTMLElement | null>(null);
  const eyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { motionEnabled } = useMotion();
  const [status, setStatus] = useState<LiveDelhiStatus | null>(null);

  useEffect(() => {
    setStatus(readDelhiStatus());
    const id = window.setInterval(() => setStatus(readDelhiStatus()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (motionEnabled) return;
    if (eyebrowRef.current) {
      eyebrowRef.current.style.opacity = "1";
      eyebrowRef.current.style.letterSpacing = "0.22em";
    }
    if (ruleRef.current) ruleRef.current.style.transform = "scaleX(1)";
    wordRefs.current.forEach((span) => {
      if (span) span.style.opacity = "1";
    });
  }, [motionEnabled]);

  useScrollFrame((vh, isMobile) => {
    const el = ref.current;
    if (!el || !motionEnabled) return;
    const rect = el.getBoundingClientRect();
    const start = vh * (isMobile ? 0.88 : 0.82);
    const end = vh * (isMobile ? 0.24 : 0.18);
    const p = clamp01((start - rect.top) / (start - end + rect.height * 0.25));

    if (eyebrowRef.current) {
      eyebrowRef.current.style.letterSpacing = `${(0.14 + p * 0.12).toFixed(3)}em`;
      eyebrowRef.current.style.opacity = String(Math.max(0.45, Math.min(1, p * 1.25)));
    }
    if (ruleRef.current) {
      ruleRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    const len = WORDS.length;
    for (let i = 0; i < len; i++) {
      const span = wordRefs.current[i];
      if (!span) continue;
      const threshold = i / len;
      const alpha = Math.max(0.2, Math.min(1, (p - threshold * 0.88) / 0.16));
      span.style.opacity = alpha.toFixed(3);
    }
  }, motionEnabled);

  return (
    <section
      ref={ref}
      id="essence"
      aria-labelledby="essence-heading"
      className="flex min-h-[72svh] w-full flex-col justify-center bg-[#F3EDE2] px-4 py-20 text-[#14202E] md:min-h-[86svh] md:px-6 md:py-32"
    >
      <div className="mx-auto w-full max-w-[920px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p
            ref={eyebrowRef}
            id="essence-heading"
            className="text-[11px] uppercase tracking-[0.22em] text-[#5B7482]"
          >
            Signature Cafe · Majnu Ka Tilla
          </p>

          {/* Subtle real-time Delhi cafe status */}
          <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.16em] text-[#14202E]/78">
            <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
              {status?.isOpen !== false && motionEnabled && (
                <span
                  className="sig-live-ring absolute inset-0 bg-[#E8A54B]"
                  style={{ borderRadius: "9999px" }}
                />
              )}
              <span
                className={`relative h-2 w-2 ${
                  status?.isOpen !== false ? "bg-[#E8A54B]" : "bg-[#14202E]/35"
                }`}
                style={{ borderRadius: "9999px" }}
              />
            </span>
            <span>{status ? status.label : "Open daily 8:00 AM – 10:00 PM"}</span>
            {status?.timeIST ? (
              <span className="text-[#14202E]/55"> · {status.timeIST} IST</span>
            ) : null}
          </div>
        </div>

        <p className="font-display text-[clamp(1.85rem,4.2vw,3.6rem)] font-light leading-[1.2] tracking-[-0.015em]">
          {WORDS.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              ref={(el) => {
                wordRefs.current[idx] = el;
              }}
              className="inline-block pr-[0.25em]"
              style={{ opacity: motionEnabled ? 0.2 : 1 }}
            >
              {word}
              {idx < WORDS.length - 1 ? " " : ""}
            </span>
          ))}
        </p>

        {/* Scroll-drawn bridge-cable rule */}
        <div aria-hidden="true" className="mt-10 h-px w-full bg-[#14202E]/12 md:mt-12">
          <div
            ref={ruleRef}
            className="h-full origin-left bg-[#E8A54B] will-change-transform"
            style={{ transform: motionEnabled ? "scaleX(0)" : "scaleX(1)" }}
          />
        </div>
      </div>
    </section>
  );
}

export default EssenceScroll;
