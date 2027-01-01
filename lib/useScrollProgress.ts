"use client";

import { useEffect, useRef } from "react";

type ScrollCallback = (viewportHeight: number, isMobile: boolean) => void;

const subscribers = new Set<ScrollCallback>();
let listening = false;
let rafId = 0;

function flush() {
  rafId = 0;
  const vh = window.innerHeight || 800;
  const isMobile = window.innerWidth < 768;
  subscribers.forEach((fn) => fn(vh, isMobile));
}

function schedule() {
  if (rafId !== 0) return;
  rafId = window.requestAnimationFrame(flush);
}

function ensureListening() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

function cleanupListening() {
  if (!listening || subscribers.size > 0 || typeof window === "undefined") return;
  listening = false;
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
  if (rafId !== 0) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

/**
 * Shared singleton scroll listener batched inside a single requestAnimationFrame pass.
 * Components mutate DOM refs directly (CSS variables / transforms) instead of calling
 * React setState on every scroll pixel — keeping phone scrolling locked at 60fps.
 */
export function useScrollFrame(callback: ScrollCallback, enabled = true) {
  const cbRef = useRef<ScrollCallback>(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    const handler: ScrollCallback = (vh, isMobile) => cbRef.current(vh, isMobile);
    subscribers.add(handler);
    ensureListening();
    // Run immediately on mount to sync initial scroll position
    handler(window.innerHeight || 800, window.innerWidth < 768);

    return () => {
      subscribers.delete(handler);
      cleanupListening();
    };
  }, [enabled]);
}

export function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

export function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
