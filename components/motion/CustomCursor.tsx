"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

type CursorLabel = "VIEW" | "OPEN" | "BOOK" | null;

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable ||
    Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
  );
}

/**
 * Custom editorial cursor for desktop fine-pointer devices only.
 * - Gold dot (#C9A24B) + smooth trailing ring
 * - Contextual micro-label pulled from `[data-cursor="VIEW" | "OPEN" | "BOOK"]`
 * - Automatically hidden on touch devices, inputs, and when motion is reduced.
 */
export function CustomCursor() {
  const { motionEnabled } = useMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<CursorLabel>(null);
  const [pressed, setPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number | null>(null);
  const labelRef = useRef<CursorLabel>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !motionEnabled) {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();

    if (mq.addEventListener) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, [motionEnabled]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;

      if (isEditableElement(e.target)) {
        setVisible(false);
        return;
      }

      setVisible(true);

      let nextLabel: CursorLabel = null;
      if (e.target instanceof HTMLElement) {
        const el = e.target.closest<HTMLElement>("[data-cursor]");
        const raw = el?.dataset.cursor?.toUpperCase();
        if (raw === "VIEW" || raw === "OPEN" || raw === "BOOK") {
          nextLabel = raw;
        }
      }

      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setLabel(nextLabel);
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    const animate = () => {
      const rx = ringPos.current.x + (targetPos.current.x - ringPos.current.x) * 0.16;
      const ry = ringPos.current.y + (targetPos.current.y - ringPos.current.y) * 0.16;
      ringPos.current.x = rx;
      ringPos.current.y = ry;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      rafRef.current = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.removeEventListener("pointerleave", handleLeave);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = Boolean(label);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[85] hidden md:block">
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border border-[#C9A24B]/80 transition-[width,height,background-color,opacity] duration-200 ease-out ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          hasLabel
            ? "h-16 w-16 bg-[#0B1D33]/72 backdrop-blur-[4px]"
            : pressed
              ? "h-7 w-7 bg-[#C9A24B]/18"
              : "h-9 w-9 bg-transparent"
        }`}
        style={{ willChange: "transform" }}
      >
        {label && (
          <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-[#F4EBDA]">
            {label}
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#C9A24B] transition-opacity duration-150 ${
          visible && !hasLabel ? "opacity-100" : "opacity-0"
        }`}
        style={{ willChange: "transform" }}
      />
    </div>
  );
}
