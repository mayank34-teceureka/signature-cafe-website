"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CHAPTERS } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { BracketLink } from "@/components/ui/BracketLink";
import { SideReveal } from "@/components/motion/SideReveal";

/**
 * Noren Guide §5 — Exact sticky 3-chapter 50/50 scrollytelling elevated with:
 * - Whisper-soft warm gold seam riding the leading edge of each vertical curtain wipe
 * - Subtle mouse depth parallax on desktop photographs (±8px)
 * - Soft ambient corner aura gently warming as you scroll into // TONIGHT
 * - Crisp 01 / 02 / 03 hairline progress needle pinned quietly bottom-right
 */
export function ChapterStorySection() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { motionEnabled } = useMotion();
  const [progress, setProgress] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = wrapRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        if (total <= 0) {
          setProgress(0);
          return;
        }
        setProgress(Math.max(0, Math.min(1, -rect.top / total)));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!motionEnabled) {
      setTilt({ x: 0, y: 0 });
      return;
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setTilt({ x: nx * -8, y: ny * -8 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [motionEnabled]);

  const activeIdx = progress < 0.36 ? 0 : progress < 0.72 ? 1 : 2;
  const activeChapter = CHAPTERS[activeIdx];
  const ctaTargets = ["/the-rooftop", "/the-kitchen", "/tonight"];

  const wipe2 = Math.max(0, Math.min(1, (progress - 0.24) / 0.22));
  const wipe3 = Math.max(0, Math.min(1, (progress - 0.6) / 0.22));

  // Faint golden seam opacity peaks while a curtain is actively sliding
  const seam2Opacity = wipe2 > 0.02 && wipe2 < 0.98 ? Math.sin(wipe2 * Math.PI) : 0;
  const seam3Opacity = wipe3 > 0.02 && wipe3 < 0.98 ? Math.sin(wipe3 * Math.PI) : 0;

  return (
    <section
      aria-label="Signature Cafe Delhi — Three Chapters"
      className="w-full bg-[#F4EBD9] text-[#14202E]"
    >
      {/* Desktop Sticky 50/50 Noren Scrollytelling */}
      <div ref={wrapRef} className="relative hidden md:block md:h-[320vh]">
        <div className="sticky top-0 grid h-[100svh] w-full grid-cols-2 overflow-hidden">
          {/* Left Cream Half with subtle warming ambient light as progress rises */}
          <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#F4EBD9] px-5 py-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-[52vh] w-[52vh] transition-opacity duration-700"
              style={{
                background:
                  "radial-gradient(circle, rgba(201,162,75,0.16) 0%, rgba(244,235,217,0) 70%)",
                opacity: 0.35 + progress * 0.65,
              }}
            />

            {/* Label top-left at exact 20px gutter */}
            <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em]">
              <span className="text-[#14202E]/75">
                {activeChapter.eyebrow.startsWith("//")
                  ? activeChapter.eyebrow
                  : `// ${activeChapter.eyebrow}`}
              </span>
              <span className="text-[#C9A24B]">{`0${activeIdx + 1} / 03`}</span>
            </div>

            {/* Low-left anchored ~360px text column */}
            <div className="relative z-10 mt-auto mb-16 max-w-[360px] min-h-[220px]">
              {CHAPTERS.map((chap, idx) => {
                const isCurrent = idx === activeIdx;
                const offsetX = idx < activeIdx ? -26 : idx > activeIdx ? 26 : 0;
                return (
                  <div
                    key={chap.id}
                    aria-hidden={!isCurrent}
                    className={
                      isCurrent
                        ? "relative pointer-events-auto"
                        : "pointer-events-none absolute inset-0"
                    }
                    style={{
                      opacity: isCurrent ? 1 : 0,
                      transform: motionEnabled
                        ? `translate3d(${offsetX}px, 0, 0)`
                        : "none",
                      transitionProperty: motionEnabled ? "opacity, transform" : "opacity",
                      transitionDuration: motionEnabled ? "750ms" : "300ms",
                      transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    <h2 className="font-mono text-[11px] uppercase leading-[1.55] tracking-[0.18em] text-[#14202E] md:text-[12px]">
                      {chap.headline}
                    </h2>
                    <div
                      aria-hidden="true"
                      className="my-6 h-px origin-left bg-[#C9A24B]/70 transition-transform duration-700"
                      style={{
                        width: "44px",
                        transform: isCurrent ? "scaleX(1)" : "scaleX(0)",
                      }}
                    />
                    <p className="font-mono text-[11px] uppercase leading-[1.7] tracking-[0.15em] text-[#14202E]/80 md:text-[12px]">
                      {chap.body}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Bottom-left [ Explore ] + hairline progress meter */}
            <div className="relative z-10 flex items-center justify-between">
              <BracketLink href={ctaTargets[activeIdx]} tone="dark">
                Explore
              </BracketLink>

              <div aria-hidden="true" className="relative h-[2px] w-24 bg-[#14202E]/12">
                <div
                  className="h-full origin-left bg-[#C9A24B]"
                  style={{ transform: `scaleX(${progress.toFixed(4)})` }}
                />
              </div>
            </div>
          </div>

          {/* Right Full-Height Edge-to-Edge Photos with silky gold-seam curtain wipes */}
          <div className="relative h-full w-full overflow-hidden bg-[#002345]">
            <div
              className="absolute inset-0 will-change-transform"
              style={{
                transform: motionEnabled
                  ? `translate3d(${tilt.x.toFixed(1)}px, ${tilt.y.toFixed(1)}px, 0) scale(${(
                      1.07 -
                      progress * 0.03
                    ).toFixed(4)})`
                  : "none",
                transition: "transform 480ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <Image
                src={CHAPTERS[0].image}
                alt={CHAPTERS[0].imageAlt}
                fill
                sizes="50vw"
                className="object-cover object-center"
              />
            </div>

            <div
              className="absolute inset-0 will-change-[clip-path,transform]"
              style={{
                clipPath: `inset(${((1 - wipe2) * 100).toFixed(2)}% 0 0 0)`,
                transform: motionEnabled
                  ? `translate3d(${tilt.x.toFixed(1)}px, ${tilt.y.toFixed(1)}px, 0) scale(${(
                      1.07 -
                      wipe2 * 0.04
                    ).toFixed(4)})`
                  : "none",
                transition: "transform 480ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <Image
                src={CHAPTERS[1].image}
                alt={CHAPTERS[1].imageAlt}
                fill
                sizes="50vw"
                className="object-cover object-center"
              />
            </div>

            {/* Leading soft warm gold seam riding Chapter 02 curtain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-[2px]"
              style={{
                top: `${((1 - wipe2) * 100).toFixed(2)}%`,
                opacity: seam2Opacity * 0.85,
                background:
                  "linear-gradient(90deg, rgba(201,162,75,0.2) 0%, rgba(255,232,175,0.95) 50%, rgba(201,162,75,0.2) 100%)",
              }}
            />

            <div
              className="absolute inset-0 will-change-[clip-path,transform]"
              style={{
                clipPath: `inset(${((1 - wipe3) * 100).toFixed(2)}% 0 0 0)`,
                transform: motionEnabled
                  ? `translate3d(${tilt.x.toFixed(1)}px, ${tilt.y.toFixed(1)}px, 0) scale(${(
                      1.07 -
                      wipe3 * 0.04
                    ).toFixed(4)})`
                  : "none",
                transition: "transform 480ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <Image
                src={CHAPTERS[2].image}
                alt={CHAPTERS[2].imageAlt}
                fill
                sizes="50vw"
                className="object-cover object-center"
              />
            </div>

            {/* Leading soft warm gold seam riding Chapter 03 curtain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 h-[2px]"
              style={{
                top: `${((1 - wipe3) * 100).toFixed(2)}%`,
                opacity: seam3Opacity * 0.85,
                background:
                  "linear-gradient(90deg, rgba(201,162,75,0.2) 0%, rgba(255,232,175,0.95) 50%, rgba(201,162,75,0.2) 100%)",
              }}
            />

            {/* Whisper-soft warm edge vignette matching night mood */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(0,35,69,0) 56%, rgba(0,35,69,0.28) 100%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile Adaptation (§5): photo first, then full-width cream text block */}
      <div className="block md:hidden">
        {CHAPTERS.map((chap, idx) => (
          <article key={chap.id} id={chap.id} className="relative flex w-full flex-col bg-[#F4EBD9]">
            <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-[#002345]">
              <Image
                src={chap.image}
                alt={chap.imageAlt}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(0,35,69,0) 65%, rgba(0,35,69,0.26) 100%)",
                }}
              />
            </div>

            <div className="relative z-10 w-full space-y-6 bg-[#F4EBD9] px-4 py-10">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#14202E]/70">
                  {chap.eyebrow.startsWith("//") ? chap.eyebrow : `// ${chap.eyebrow}`}
                </span>
                <span className="text-[#C9A24B]">{`0${idx + 1} / 03`}</span>
              </div>

              <SideReveal direction={idx % 2 === 0 ? "left" : "right"} distance={20}>
                <h2 className="font-mono text-[11px] uppercase leading-[1.55] tracking-[0.16em] text-[#14202E]">
                  {chap.headline}
                </h2>
                <div aria-hidden="true" className="my-4 h-px w-10 bg-[#C9A24B]/70" />
                <p className="font-mono text-[11px] uppercase leading-[1.75] tracking-[0.14em] text-[#14202E]/80">
                  {chap.body}
                </p>
              </SideReveal>

              <div>
                <BracketLink href={ctaTargets[idx]} tone="dark">
                  Explore
                </BracketLink>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
