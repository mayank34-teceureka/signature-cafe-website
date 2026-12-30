"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

export interface SideRevealProps {
  children: React.ReactNode;
  direction?: "left" | "right";
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
}

/**
 * Editorial sideways text/element reveal.
 * Slides cleanly along the X axis with a smooth expo-out settle;
 * degrades strictly to opacity-only under reduced motion.
 */
export function SideReveal({
  children,
  direction = "left",
  distance = 44,
  delay = 0,
  duration = 900,
  className = "",
}: SideRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const sign = direction === "left" ? -1 : 1;
  const offset = motionEnabled && !visible ? sign * distance : 0;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: motionEnabled ? `translate3d(${offset}px, 0, 0)` : "none",
        transitionProperty: motionEnabled ? "opacity, transform" : "opacity",
        transitionDuration: `${motionEnabled ? duration : 350}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transitionDelay: `${motionEnabled ? delay : 0}ms`,
        willChange: motionEnabled ? "opacity, transform" : "auto",
      }}
    >
      {children}
    </div>
  );
}
