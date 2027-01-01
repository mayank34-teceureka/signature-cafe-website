"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

type CursorLabel = "TASTE" | "VIEW" | "OPEN" | "BOOK" | "DRIFT" | "SLIDE" | null;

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
 * Bespoke Restaurant Editorial Cursor (desktop fine-pointer only):
 * - Hollow amber diamond reticle + spring-trailing circle.
 * - Expands into a warm dark-navy frosted disc with contextual restaurant labels:
 *   TASTE (dishes), SLIDE (side-scroll tracks), DRIFT (kinetic text),
 *   VIEW (photos), BOOK (reserve), OPEN (links/menu).
 * - Re-evaluates hovered element on scroll so context updates even with a still mouse.
 */
export function CustomCursor() {
  const { motionEnabled } = useMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<CursorLabel>(null);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -120, y: -120 });
  const ringPos = useRef({ x: -120, y: -120 });
  const rafRef = useRef<number | null>(null);
  const labelRef = useRef<CursorLabel>(null);
  const interactiveRef = useRef(false);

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

    document.documentElement.classList.add("has-custom-cursor");

    const updateHoverAt = (x: number, y: number, target?: EventTarget | null) => {
      const hit =
        target instanceof HTMLElement ? target : document.elementFromPoint(x, y);

      if (isEditableElement(hit)) {
        setVisible(false);
        return;
      }

      let nextLabel: CursorLabel = null;
      let nextInteractive = false;

      if (hit instanceof HTMLElement) {
        const cursorEl = hit.closest<HTMLElement>("[data-cursor]");
        const raw = cursorEl?.dataset.cursor?.toUpperCase();
        if (
          raw === "TASTE" ||
          raw === "VIEW" ||
          raw === "OPEN" ||
          raw === "BOOK" ||
          raw === "DRIFT" ||
          raw === "SLIDE"
        ) {
          nextLabel = raw;
        }
        nextInteractive = Boolean(hit.closest("a, button, [role='tab']"));
      }

      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setLabel(nextLabel);
      }
      if (nextInteractive !== interactiveRef.current) {
        interactiveRef.current = nextInteractive;
        setHoverInteractive(nextInteractive);
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      setVisible(true);
      updateHoverAt(e.clientX, e.clientY, e.target);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) rotate(45deg)`;
      }
    };

    let scrollCheckRaf = 0;
    const handleScroll = () => {
      if (targetPos.current.x < 0 || scrollCheckRaf) return;
      scrollCheckRaf = window.requestAnimationFrame(() => {
        scrollCheckRaf = 0;
        updateHoverAt(targetPos.current.x, targetPos.current.y);
      });
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    const animate = () => {
      const ease = labelRef.current ? 0.14 : 0.18;
      ringPos.current.x += (targetPos.current.x - ringPos.current.x) * ease;
      ringPos.current.y += (targetPos.current.y - ringPos.current.y) * ease;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafRef.current = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.removeEventListener("pointerleave", handleLeave);
      if (scrollCheckRaf) window.cancelAnimationFrame(scrollCheckRaf);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = Boolean(label);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] hidden md:block">
      <div
        ref={ringRef}
        style={{
          borderRadius: "9999px",
          willChange: "transform",
        }}
        className={[
          "fixed left-0 top-0 flex items-center justify-center transition-[width,height,background-color,border-color,opacity,backdrop-filter] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
          visible ? "opacity-100" : "opacity-0",
          hasLabel
            ? pressed
              ? "h-[72px] w-[72px] border border-[#E8A54B] bg-[#061222]/86 backdrop-blur-md"
              : "h-[82px] w-[82px] border border-[#E8A54B]/90 bg-[#061222]/80 backdrop-blur-md"
            : hoverInteractive
              ? "h-[52px] w-[52px] border border-[#E8A54B] bg-[#E8A54B]/12"
              : pressed
                ? "h-[28px] w-[28px] border border-[#E8A54B] bg-[#E8A54B]/20"
                : "h-[38px] w-[38px] border border-[#E8A54B]/70 bg-transparent",
        ].join(" ")}
      >
        {label ? (
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#F3EDE2]">
            {label}
          </span>
        ) : null}
      </div>

      <div
        ref={dotRef}
        className={`fixed left-0 top-0 transition-[width,height,opacity,background-color] duration-150 ${
          visible && !hasLabel ? "opacity-100" : "opacity-0"
        } ${hoverInteractive ? "h-2.5 w-2.5 bg-[#F3EDE2]" : "h-2 w-2 bg-[#E8A54B]"}`}
        style={{ willChange: "transform" }}
      />
    </div>
  );
}

export default CustomCursor;
