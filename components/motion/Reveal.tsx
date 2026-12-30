"use client";

import React, { useEffect, useRef, useState } from "react";
import { MOTION } from "@/lib/motionTokens";
import { useMotion } from "@/components/motion/MotionProvider";

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Delay in seconds */
  delay?: number;
  /** Vertical rise offset in px (ignored when reduced motion is active) */
  y?: number;
  /** Duration in seconds */
  duration?: number;
  /** Trigger once or re-animate on re-entry */
  once?: boolean;
  /** Semantic wrapper element */
  as?: "div" | "section" | "article" | "header" | "span";
}

/**
 * Slow curtain editorial fade-rise reveal.
 * Uses IntersectionObserver for zero ScrollTrigger pin interference and
 * switches strictly to opacity-only transitions when motion is reduced.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 22,
  duration = MOTION.duration.slow,
  once = true,
  as: Tag = "div",
}: RevealProps) {
  const { motionEnabled } = useMotion();
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setShown(false);
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -48px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  const effectiveY = motionEnabled ? y : 0;
  const effectiveDuration = motionEnabled ? duration : MOTION.duration.fast;
  const effectiveDelay = motionEnabled ? delay : 0;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown
          ? "translate3d(0, 0, 0)"
          : `translate3d(0, ${effectiveY}px, 0)`,
        transitionProperty: motionEnabled ? "opacity, transform" : "opacity",
        transitionDuration: `${effectiveDuration}s`,
        transitionTimingFunction: MOTION.cssEase.editorial,
        transitionDelay: `${effectiveDelay}s`,
        willChange: shown ? "auto" : motionEnabled ? "opacity, transform" : "opacity",
      }}
    >
      {children}
    </Tag>
  );
}
