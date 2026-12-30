"use client";

import { useEffect, useState } from "react";

/**
 * Shared Motion System Tokens (Master Plan Part 4.5).
 * Single source of truth for durations, GSAP/CSS easings, and staggers.
 */
export const MOTION = {
  duration: {
    instant: 0.15,
    fast: 0.25,
    base: 0.45,
    slow: 0.8,
    cinematic: 1.2,
  },
  ease: {
    editorial: "expo.out",
    smooth: "power3.out",
    ambient: "sine.inOut",
  },
  cssEase: {
    editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
    smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
    ambient: "cubic-bezier(0.37, 0, 0.63, 1)",
  },
  stagger: {
    tight: 0.04,
    base: 0.07,
    editorial: 0.12,
  },
} as const;

export type MotionDurationKey = keyof typeof MOTION.duration;
export type MotionEaseKey = keyof typeof MOTION.ease;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function getSystemReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Lightweight standalone hook that tracks OS `prefers-reduced-motion`.
 * Components inside <MotionProvider> should prefer `useMotion()` so the
 * footer Motion On/Reduced toggle is respected as well.
 */
export function useMotionPreference(): {
  prefersReducedMotion: boolean;
  motionAllowed: boolean;
} {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = () => setPrefersReducedMotion(mq.matches);
    update();

    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return {
    prefersReducedMotion,
    motionAllowed: !prefersReducedMotion,
  };
}
