"use client";

import React, { useMemo, useRef, useState } from "react";

export interface HairlineBridgeProps {
  /** Stroke drawing progress in [0, 1]. Used by the preloader and reveals. */
  drawProgress?: number;
  /** Gentle pointer-driven isometric tilt inspired by the `hairline` package. */
  interactive?: boolean;
  /** Show quiet architectural elevation callouts (9px mono). */
  showAnnotations?: boolean;
  /** Optional accessible label; if omitted the SVG is marked decorative. */
  ariaLabel?: string;
  /** Override base line stroke color (defaults to currentColor / cream). */
  strokeColor?: string;
  /** Override accent beacon/spine color (defaults to --gold). */
  accentColor?: string;
  className?: string;
}

interface Point2D {
  x: number;
  y: number;
}

interface StrokeSegment {
  d: string;
  length: number;
  layer: "primary" | "cable" | "backstay" | "accent" | "water";
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(0, Math.min(1, value));
}

function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Compute the Signature Bridge's iconic inclined bow-like twin pylon geometry
 * mirroring `blender/build_signature_bridge.py`:
 *   x(t) sweeps outward then curves slightly inward at apex crown,
 *   legs converge gracefully from twin pedestals to a narrow viewing deck.
 */
function pylonPoint(t: number, legOffset: number): Point2D {
  const x = 258 + 72 * Math.sin(t * 1.15) - 14 * Math.pow(t, 3);
  const y = 176 - (150 * t - 8 * Math.pow(t, 2));
  const offset = legOffset * (1 - 0.72 * Math.pow(t, 1.25));
  return { x: x + offset, y };
}

/**
 * Architectural hairline SVG line-figure drawing Delhi's Signature Bridge
 * (inclined bow pylon + 15 fan stay cables + 6 backstay anchors + Yamuna line).
 * Inspired by `@lucasmarkes/hairline` monoline CAD plates.
 */
export function HairlineBridge({
  drawProgress = 1,
  interactive = false,
  showAnnotations = false,
  ariaLabel,
  strokeColor = "var(--cream)",
  accentColor = "var(--gold)",
  className = "",
}: HairlineBridgeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const progress = clamp01(drawProgress);

  const segments = useMemo<StrokeSegment[]>(() => {
    const segs: StrokeSegment[] = [];
    const numSegs = 14;
    const deckY = 146;
    const waterY = 180;

    // 1. Twin pylon legs (front & rear leg offset for isometric depth)
    for (const legOff of [-9, 9]) {
      let d = "";
      let total = 0;
      let prev: Point2D | null = null;
      for (let i = 0; i <= numSegs; i++) {
        const pt = pylonPoint(i / numSegs, legOff);
        if (i === 0) {
          d = `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        } else {
          d += ` L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
          if (prev) total += dist(prev, pt);
        }
        prev = pt;
      }
      segs.push({ d, length: total, layer: "primary" });
    }

    // 2. Gold architectural spine highlight along leading pylon face
    {
      let d = "";
      let total = 0;
      let prev: Point2D | null = null;
      for (let i = 1; i <= numSegs; i++) {
        const pt = pylonPoint(i / numSegs, -9);
        const shifted = { x: pt.x - 2.4, y: pt.y };
        if (i === 1) {
          d = `M ${shifted.x.toFixed(1)} ${shifted.y.toFixed(1)}`;
        } else {
          d += ` L ${shifted.x.toFixed(1)} ${shifted.y.toFixed(1)}`;
          if (prev) total += dist(prev, shifted);
        }
        prev = shifted;
      }
      segs.push({ d, length: total, layer: "accent" });
    }

    // 3. Cross-bracing struts between converging legs
    for (const idx of [3, 6, 9, 11, 13]) {
      const t = idx / numSegs;
      const a = pylonPoint(t, -9);
      const b = pylonPoint(t, 9);
      segs.push({
        d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
        length: dist(a, b),
        layer: "primary",
      });
    }

    // 4. Main fan stay cables (15 crisp hairlines spanning left over the Yamuna)
    const numMain = 15;
    for (let i = 0; i < numMain; i++) {
      const frac = i / (numMain - 1);
      const t = 0.45 + 0.51 * frac;
      const top = pylonPoint(t, -9);
      const anchorX = 48 + 186 * frac;
      const bot: Point2D = { x: anchorX, y: deckY };
      segs.push({
        d: `M ${(top.x - 2).toFixed(1)} ${top.y.toFixed(1)} L ${bot.x.toFixed(1)} ${bot.y.toFixed(1)}`,
        length: dist(top, bot),
        layer: "cable",
      });
    }

    // 5. Backstay cables anchoring right side down to counterweight block
    const numBack = 6;
    for (let i = 0; i < numBack; i++) {
      const frac = i / (numBack - 1);
      const t = 0.62 + 0.34 * frac;
      const top = pylonPoint(t, 9);
      const bot: Point2D = { x: 334 + 34 * frac, y: deckY };
      segs.push({
        d: `M ${(top.x + 1.5).toFixed(1)} ${top.y.toFixed(1)} L ${bot.x.toFixed(1)} ${bot.y.toFixed(1)}`,
        length: dist(top, bot),
        layer: "backstay",
      });
    }

    // 6. Box-girder road deck (double hairline) + subtle lamp masts
    segs.push({ d: `M 16 ${deckY} L 386 ${deckY}`, length: 370, layer: "primary" });
    segs.push({
      d: `M 16 ${deckY + 4.5} L 386 ${deckY + 4.5}`,
      length: 370,
      layer: "primary",
    });

    // Bridge counterweight block outline on right bank
    segs.push({
      d: `M 326 ${deckY + 4.5} L 374 ${deckY + 4.5} L 378 ${waterY - 2} L 322 ${waterY - 2} Z`,
      length: 168,
      layer: "primary",
    });

    // Pylon pedestal foot
    segs.push({
      d: `M 243 ${waterY - 12} L 273 ${waterY - 12} L 276 ${waterY - 2} L 240 ${waterY - 2} Z`,
      length: 84,
      layer: "primary",
    });

    // Minimal bridge lamp bollards along deck
    for (let lx = 36; lx <= 212; lx += 44) {
      segs.push({
        d: `M ${lx} ${deckY} L ${lx} ${deckY - 6}`,
        length: 6,
        layer: "cable",
      });
    }

    // 7. Apex viewing deck crown
    const apexL = pylonPoint(1, -9);
    const apexR = pylonPoint(1, 9);
    const cx = (apexL.x + apexR.x) / 2;
    const cy = (apexL.y + apexR.y) / 2;
    segs.push({
      d: `M ${(cx - 7).toFixed(1)} ${(cy + 1).toFixed(1)} L ${(cx + 8).toFixed(1)} ${(cy - 2).toFixed(1)} L ${(cx + 10).toFixed(1)} ${(cy - 7).toFixed(1)} L ${(cx - 5).toFixed(1)} ${(cy - 4).toFixed(1)} Z`,
      length: 44,
      layer: "accent",
    });

    // 8. Yamuna water horizon & subtle reflection echoes
    segs.push({ d: `M 8 ${waterY} L 392 ${waterY}`, length: 384, layer: "water" });
    segs.push({ d: `M 72 ${waterY + 10} L 188 ${waterY + 10}`, length: 116, layer: "water" });
    segs.push({ d: `M 218 ${waterY + 10} L 310 ${waterY + 10}`, length: 92, layer: "water" });
    segs.push({ d: `M 142 ${waterY + 19} L 248 ${waterY + 19}`, length: 106, layer: "water" });
    segs.push({ d: `M 280 ${waterY + 19} L 336 ${waterY + 19}`, length: 56, layer: "water" });

    return segs;
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !containerRef.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 8).toFixed(2)),
      ry: Number((nx * 10).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    if (interactive) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  const layerStyle = (layer: StrokeSegment["layer"]) => {
    switch (layer) {
      case "accent":
        return { stroke: accentColor, strokeWidth: 1.15, opacity: 0.95 };
      case "primary":
        return { stroke: strokeColor, strokeWidth: 0.95, opacity: 0.82 };
      case "cable":
        return { stroke: strokeColor, strokeWidth: 0.48, opacity: 0.52 };
      case "backstay":
        return { stroke: strokeColor, strokeWidth: 0.55, opacity: 0.62 };
      case "water":
        return { stroke: strokeColor, strokeWidth: 0.5, opacity: 0.28 };
    }
  };

  const staggerWindow = (layer: StrokeSegment["layer"]): [number, number] => {
    switch (layer) {
      case "water":
        return [0.0, 0.45];
      case "primary":
        return [0.06, 0.72];
      case "backstay":
        return [0.42, 0.88];
      case "cable":
        return [0.35, 0.96];
      case "accent":
        return [0.58, 1.0];
    }
  };

  const apexCenter = pylonPoint(1, 0);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative select-none ${className}`}
      style={
        interactive
          ? {
              perspective: "900px",
            }
          : undefined
      }
    >
      <div
        className="w-full transition-transform duration-300 ease-out"
        style={
          interactive
            ? {
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
      >
        <svg
          viewBox="0 0 400 210"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full overflow-visible"
          role={ariaLabel ? "img" : undefined}
          aria-label={ariaLabel}
          aria-hidden={ariaLabel ? undefined : true}
        >
          {segments.map((seg, idx) => {
            const [start, end] = staggerWindow(seg.layer);
            const localP = clamp01((progress - start) / (end - start));
            const style = layerStyle(seg.layer);
            return (
              <path
                key={idx}
                d={seg.d}
                stroke={style.stroke}
                strokeWidth={style.strokeWidth}
                strokeOpacity={style.opacity}
                strokeLinecap="square"
                strokeLinejoin="miter"
                strokeDasharray={seg.length}
                strokeDashoffset={seg.length * (1 - localP)}
              />
            );
          })}

          {/* Apex gold beacon square */}
          <rect
            x={apexCenter.x - 1.5}
            y={apexCenter.y - 10.5}
            width="4.5"
            height="2"
            fill={accentColor}
            fillOpacity={clamp01((progress - 0.8) / 0.2)}
          />

          {/* Subtle hairline elevation ticks & labels */}
          {showAnnotations && (
            <g
              fill={strokeColor}
              fillOpacity={0.45 * clamp01((progress - 0.7) / 0.3)}
              fontFamily="var(--font-mono), monospace"
              fontSize="7"
              letterSpacing="1.4"
            >
              <line
                x1="340"
                y1={apexCenter.y - 6}
                x2="366"
                y2={apexCenter.y - 6}
                stroke={accentColor}
                strokeOpacity={0.4 * clamp01((progress - 0.7) / 0.3)}
                strokeWidth="0.5"
              />
              <text x="340" y={apexCenter.y - 10}>
                154M
              </text>
              <text x="16" y="198">
                YAMUNA · 28.705°N
              </text>
              <text x="276" y="198">
                ELEV. 01
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

export default HairlineBridge;
