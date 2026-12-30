"use client";

import React, { useEffect, useId, useRef, useState } from "react";

export interface LiquidGlassSurfaceProps {
  children: React.ReactNode;
  className?: string;
  /** Subtle keeps refraction quiet for reading chrome; medium gives slightly deeper edge optics. */
  intensity?: "subtle" | "medium";
  /** Which hairline edges to render (strictly 1px crisp borders). */
  borderSides?: "top" | "bottom" | "all" | "none";
  /** Semantic HTML tag to render. */
  as?: "div" | "nav" | "section" | "aside";
  /** Toggle glass filter effect on/off (e.g. header transparent at top). */
  active?: boolean;
  style?: React.CSSProperties;
}

/**
 * Generates a square-edged optical displacement map adapted from
 * `liquid-glass-react`'s ShaderDisplacementGenerator (`roundedRectSDF` with radius = 0)
 * so edge refraction respects Signature Cafe's architectural square corners (`rounded-none`).
 */
function generateSquareEdgeMap(width: number, height: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const borderBand = Math.max(4, Math.min(width, height) * 0.24);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Distance from nearest straight edge (square SDF, zero corner radius)
      const dxEdge = Math.min(x, width - 1 - x);
      const dyEdge = Math.min(y, height - 1 - y);
      const d = Math.min(dxEdge, dyEdge);

      let nx = 0;
      let ny = 0;

      if (d < borderBand) {
        const t = 1 - d / borderBand;
        // Smoothstep edge falloff mirroring shader-utils.ts
        const mag = t * t * (3 - 2 * t);
        if (dxEdge < dyEdge) {
          nx = x < width / 2 ? -mag : mag;
        } else {
          ny = y < height / 2 ? -mag : mag;
        }
      }

      const r = Math.max(0, Math.min(255, Math.round((nx * 0.5 + 0.5) * 255)));
      const g = Math.max(0, Math.min(255, Math.round((ny * 0.5 + 0.5) * 255)));
      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = g;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/**
 * Architectural Liquid Glass surface adapted from `liquid-glass-react`.
 * Features subtle SVG `feDisplacementMap` edge refraction + frosted `--night-deep` backdrop blur.
 * Strictly square corners (`rounded-none`), zero drop shadow, automatic graceful fallback
 * for Firefox, SSR, and reduced-motion preferences.
 */
export function LiquidGlassSurface({
  children,
  className = "",
  intensity = "subtle",
  borderSides = "bottom",
  as = "div",
  active = true,
  style,
}: LiquidGlassSurfaceProps) {
  const rawId = useId();
  const filterId = `lg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const surfaceRef = useRef<HTMLElement>(null);
  const [mapUrl, setMapUrl] = useState<string>("");
  const [canUseSvgRefraction, setCanUseSvgRefraction] = useState(false);

  useEffect(() => {
    if (!active) return;
    if (typeof window === "undefined") return;

    const ua = navigator.userAgent.toLowerCase();
    const isFirefox = ua.includes("firefox");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (isFirefox || reducedMotion) {
      setCanUseSvgRefraction(false);
      return;
    }

    const url = generateSquareEdgeMap(160, 64);
    if (url) {
      setMapUrl(url);
      setCanUseSvgRefraction(true);
    }
  }, [active]);

  const displacementScale = intensity === "medium" ? 10 : 5;
  const blurPx = intensity === "medium" ? 16 : 12;

  const borderClass =
    borderSides === "top"
      ? "border-t border-cream/12"
      : borderSides === "bottom"
        ? "border-b border-cream/12"
        : borderSides === "all"
          ? "border border-cream/12"
          : "";

  const Tag = as;

  return (
    <Tag
      ref={surfaceRef as React.RefObject<never>}
      className={[
        "relative rounded-none",
        active ? borderClass : "border-transparent",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {/* Hidden SVG displacement filter definition — edge-only refraction */}
      {active && canUseSvgRefraction && mapUrl && (
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          className="pointer-events-none absolute"
        >
          <defs>
            <filter
              id={filterId}
              x="-5%"
              y="-5%"
              width="110%"
              height="110%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={mapUrl}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="DISP_MAP"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="DISP_MAP"
                scale={displacementScale}
                xChannelSelector="R"
                yChannelSelector="B"
                result="REFRACTED"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Translucent optical backdrop layer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-none transition-opacity duration-300 ease-out"
        style={{
          opacity: active ? 1 : 0,
          backgroundColor:
            intensity === "medium"
              ? "rgba(6, 18, 34, 0.84)"
              : "rgba(6, 18, 34, 0.74)",
          backdropFilter: active
            ? `blur(${blurPx}px) saturate(140%)`
            : "none",
          WebkitBackdropFilter: active
            ? `blur(${blurPx}px) saturate(140%)`
            : "none",
          filter:
            active && canUseSvgRefraction && mapUrl
              ? `url(#${filterId})`
              : undefined,
        }}
      />

      {/* Razor-sharp inner content */}
      <div className="relative z-10">{children}</div>
    </Tag>
  );
}

export default LiquidGlassSurface;
