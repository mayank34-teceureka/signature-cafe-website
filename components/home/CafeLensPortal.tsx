"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SVG_NS = "http://www.w3.org/2000/svg";
const XLINK_NS = "http://www.w3.org/1999/xlink";

// Exact indices of the two dark sunglasses lens glass paths (#412823) in public/charactor.svg
const LENS_PATH_INDICES = [1152, 1205];
// Exact center of the left sunglasses lens (cx: 842, cy: 773 inside 2048x2048 viewBox)
const ZOOM_FOCUS_POINT = "41.1% 37.7%";
const FINAL_ZOOM_SCALE = 12;
const GLARES_PER_LENS = 2;

const HEADLINE_WORDS = ["Freshly", "Roasted.", "Slowly", "Poured."];

export function CafeLensPortal() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const fullRevealRef = useRef<HTMLImageElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const container = svgContainerRef.current;
    const fullReveal = fullRevealRef.current;
    if (!section || !container || !fullReveal) return;

    let cancelled = false;
    let trigger: ScrollTrigger | null = null;

    (async () => {
      try {
        const res = await fetch("/charactor.svg");
        if (!res.ok || cancelled) return;
        const markup = await res.text();
        if (cancelled) return;

        container.innerHTML = markup;
        const svg = container.querySelector("svg");
        if (!svg) return;

        svg.removeAttribute("width");
        svg.removeAttribute("height");
        svg.style.cssText =
          "position:absolute;bottom:0;left:50%;transform:translateX(-50%) translateZ(0);width:55%;min-width:680px;max-height:92svh;will-change:transform;backface-visibility:hidden;";

        const defs = document.createElementNS(SVG_NS, "defs");
        svg.insertBefore(defs, svg.firstChild);

        const allPaths = [...svg.querySelectorAll("path")];
        const lensShapes = LENS_PATH_INDICES.map((i) => allPaths[i]).filter(Boolean);

        const glareBands: { band: SVGRectElement; sweepDistance: number }[] = [];
        const portalImages: SVGImageElement[] = [];
        const glowOutlines: SVGPathElement[] = [];

        lensShapes.forEach((lensShape, index) => {
          const bounds = lensShape.getBBox();

          const clipId = `sig-cafe-lens-clip-${index}`;
          const clipPath = document.createElementNS(SVG_NS, "clipPath");
          clipPath.setAttribute("id", clipId);
          clipPath.appendChild(lensShape.cloneNode(true));
          defs.appendChild(clipPath);

          // Lightweight golden rim highlight (no heavy SVG blur filter -> smooth 60fps)
          const glowOutline = lensShape.cloneNode(true) as SVGPathElement;
          glowOutline.setAttribute("fill", "none");
          glowOutline.setAttribute("stroke", "#f8d49a");
          glowOutline.setAttribute("stroke-width", "16");
          glowOutline.setAttribute("opacity", "0");
          glowOutlines.push(glowOutline);

          const portalGroup = document.createElementNS(SVG_NS, "g");
          portalGroup.setAttribute("clip-path", `url(#${clipId})`);

          // Cafe photo inside the lens
          const portalImage = document.createElementNS(SVG_NS, "image");
          portalImage.setAttribute("href", "/image.png");
          portalImage.setAttributeNS(XLINK_NS, "xlink:href", "/image.png");
          portalImage.setAttribute("x", String(bounds.x));
          portalImage.setAttribute("y", String(bounds.y));
          portalImage.setAttribute("width", String(bounds.width));
          portalImage.setAttribute("height", String(bounds.height));
          portalImage.setAttribute("preserveAspectRatio", "xMidYMid slice");
          portalImage.setAttribute("opacity", "0");
          portalGroup.appendChild(portalImage);
          portalImages.push(portalImage);

          // Sweeping diagonal glass glare bands
          const bandWidth = bounds.width * 0.24;
          const sweepDistance = bounds.width + bandWidth * 2.5;
          const spacing = sweepDistance / GLARES_PER_LENS;

          for (let i = 0; i < GLARES_PER_LENS; i++) {
            const band = document.createElementNS(SVG_NS, "rect");
            band.setAttribute("x", String(bounds.x - bandWidth * 1.2 - i * spacing));
            band.setAttribute("y", String(bounds.y - bounds.height * 0.4));
            band.setAttribute("width", String(bandWidth));
            band.setAttribute("height", String(bounds.height * 1.8));
            band.setAttribute("fill", "#fdf3e7");
            band.setAttribute("opacity", "0.65");
            band.setAttribute(
              "transform",
              `rotate(18 ${bounds.x + bounds.width / 2} ${bounds.y + bounds.height / 2})`,
            );
            portalGroup.appendChild(band);
            glareBands.push({ band, sweepDistance });
          }

          svg.appendChild(portalGroup);
          svg.appendChild(glowOutline);
        });

        gsap.set(svg, {
          transformOrigin: ZOOM_FOCUS_POINT,
          transformBox: "fill-box",
        });

        const words = wordRefs.current.filter(Boolean) as HTMLSpanElement[];
        gsap.set(words, { opacity: 0 });

        trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => "+=" + window.innerHeight * 2.8,
          pin: true,
          pinSpacing: true,
          scrub: true,
          onUpdate: (self) => {
            const progress = self.progress;

            // Glare sweep across both lenses (0 -> 0.75)
            const glareProgress = Math.min(progress / 0.75, 1);
            glareBands.forEach(({ band, sweepDistance }) => {
              gsap.set(band, { x: glareProgress * sweepDistance });
            });

            // Highlight rim glow (0.05 -> 0.5)
            const glowOpacity = Math.min(Math.max((progress - 0.05) / 0.45, 0), 1);
            glowOutlines.forEach((outline) => {
              gsap.set(outline, { opacity: glowOpacity });
            });

            // Smooth GPU zoom straight into the left lens
            const scale = 1 + progress * 2 * (FINAL_ZOOM_SCALE - 1);
            gsap.set(svg, { scale });

            // Fade cafe photo inside lenses (0.4 -> 0.85)
            const lensFade =
              progress >= 0.4 ? Math.min((progress - 0.4) / 0.45, 1) : 0;
            portalImages.forEach((img) => gsap.set(img, { opacity: lensFade }));

            // Cross-fade into 100% full-screen cafe photo (0.7 -> 0.98)
            const fullFade =
              progress >= 0.7 ? Math.min((progress - 0.7) / 0.28, 1) : 0;
            gsap.set(fullReveal, { opacity: fullFade });

            // Word-by-word headline reveal (0.65 -> 0.85)
            if (words.length > 0) {
              if (progress >= 0.65 && progress <= 0.85) {
                const textProgress = (progress - 0.65) / 0.2;
                words.forEach((word, idx) => {
                  gsap.set(word, {
                    opacity: textProgress >= idx / words.length ? 1 : 0,
                  });
                });
              } else {
                gsap.set(words, { opacity: progress > 0.85 ? 1 : 0 });
              }
            }
          },
        });
      } catch (err) {
        console.error("CafeLensPortal failed to load /charactor.svg:", err);
      }
    })();

    return () => {
      cancelled = true;
      trigger?.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Signature Cafe Lens Portal"
      className="relative h-[100svh] w-full overflow-hidden bg-[#ca793f] text-[#fdf3e7]"
    >
      {/* Inline SVG container populated with /charactor.svg */}
      <div ref={svgContainerRef} className="absolute inset-0 h-full w-full" />

      {/* Full-screen cross-fade image so 100% of /image.png is visible at end of zoom */}
      <img
        ref={fullRevealRef}
        src="/image.png"
        alt="Signature Cafe interior view"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover opacity-0 will-change-[opacity]"
      />

      {/* Word-by-word scroll headline */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[2] w-[90%] max-w-3xl -translate-x-1/2 -translate-y-1/2 text-center md:w-[50%]">
        <h2 className="text-[clamp(2.75rem,5.5vw,6.5rem)] font-black uppercase leading-[0.92] tracking-tight drop-shadow-[0_8px_30px_rgba(29,20,16,0.65)]">
          {HEADLINE_WORDS.map((word, idx) => (
            <span
              key={word}
              ref={(el) => {
                wordRefs.current[idx] = el;
              }}
              className="mx-1.5 inline-block opacity-0"
            >
              {word}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
