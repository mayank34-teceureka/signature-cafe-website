"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-Scrubbed Image Sequence Scrubber (Apple-style HTML5 Canvas).
 *
 * Frame specs when you export your own Blender / Cinema 4D sequence:
 * - Format: WebP (preferred) or AVIF, 16:9 (1920x1080 or 1280x720)
 * - Count: 60–120 frames, ~40–80 KB each
 * - Naming: /frames/rooftop-0001.webp ... /frames/rooftop-0090.webp
 *
 * When no external frames exist, this renders a crisp procedural
 * day-to-night rooftop horizon & bridge arc animation at 60fps.
 */
export function FrameSequenceCanvas({
  frameCount = 90,
  frameUrlPattern,
}: {
  frameCount?: number;
  frameUrlPattern?: (index: number) => string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = container.clientWidth * dpr;
      canvas.height = container.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const images: HTMLImageElement[] = [];
    if (frameUrlPattern) {
      for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.src = frameUrlPattern(i);
        images.push(img);
      }
    }

    const drawProcedural = (progress: number) => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // Sky gradient shifting smoothly from Dawn Cream -> Amber Dusk -> Deep Night
      const r1 = Math.round(245 - progress * 240);
      const g1 = Math.round(237 - progress * 225);
      const b1 = Math.round(224 - progress * 202);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, `rgb(${r1},${g1},${b1})`);
      grad.addColorStop(1, progress > 0.5 ? "#050C16" : "#CA793F");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Sun / Moon arc
      const sunX = w * (0.15 + progress * 0.7);
      const sunY = h * (0.62 - Math.sin(progress * Math.PI) * 0.42);
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 140);
      sunGrad.addColorStop(0, "rgba(242,201,138,0.95)");
      sunGrad.addColorStop(1, "rgba(242,201,138,0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 140, 0, Math.PI * 2);
      ctx.fill();

      // Stylized Signature Bridge leaning pylon & cables
      ctx.strokeStyle = progress > 0.5 ? "rgba(242,201,138,0.75)" : "rgba(26,17,12,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.52, h * 0.85);
      ctx.quadraticCurveTo(w * 0.56, h * 0.45, w * 0.62, h * 0.24);
      ctx.stroke();

      ctx.lineWidth = 0.8;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.61 - i * 4, h * 0.27 + i * 16);
        ctx.lineTo(w * (0.18 + i * 0.05), h * 0.85);
        ctx.stroke();
      }
    };

    const drawFrame = (progress: number) => {
      if (images.length > 0) {
        const idx = Math.min(frameCount - 1, Math.floor(progress * frameCount));
        const img = images[idx];
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, 0, 0, container.clientWidth, container.clientHeight);
          return;
        }
      }
      drawProcedural(progress);
    };

    drawFrame(0);

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => drawFrame(self.progress),
    });

    return () => {
      window.removeEventListener("resize", resize);
      st.kill();
    };
  }, [frameCount, frameUrlPattern]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
    </div>
  );
}
