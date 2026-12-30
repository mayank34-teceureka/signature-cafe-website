"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { detectPerformanceTier, TIER_CONFIGS, type TierConfig } from "@/components/three/performanceTier";
import { useMotion } from "@/components/motion/MotionProvider";
import { GoldButton } from "@/components/ui/GoldButton";
import { BracketLink } from "@/components/ui/BracketLink";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { SITE } from "@/content/site";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const BridgeHeroScene = dynamic(
  () => import("@/components/three/BridgeHeroScene"),
  { ssr: false }
);

export interface BridgeHeroContainerProps {
  onReserveClick?: () => void;
  children?: React.ReactNode;
}

type ChapterId = "arrival" | "golden" | "night";

function chapterFromProgress(p: number): ChapterId {
  if (p < 0.30) return "arrival";
  if (p < 0.68) return "golden";
  return "night";
}

function bandOpacity(p: number, start: number, end: number, fade = 0.08): number {
  if (p < start - fade || p > end + fade) return 0;
  if (p < start + fade) return Math.max(0, Math.min(1, (p - (start - fade)) / (fade * 2)));
  if (p > end - fade) return Math.max(0, Math.min(1, ((end + fade) - p) / (fade * 2)));
  return 1;
}

/**
 * Homepage Hero Curtain + 240vh Continuous Scroll Story (Master Plan Part 4.1).
 * - Renders `/images/hero-poster.png` immediately so headline & CTAs are instant (LCP).
 * - Dynamically mounts the single WebGL `<BridgeHeroScene />` on Tier A/B when motion is on.
 * - Uses one GSAP ScrollTrigger (`progress` 0..1) across:
 *   0.00–0.30 Arrival   (// 04:30 PM — THE ARRIVAL)
 *   0.30–0.68 Golden    (// GOLDEN HOUR — THE VIEW)
 *   0.68–1.00 Night     (// AFTER DARK — SIGNATURE + gold cursive neon + one soft flicker)
 */
export function BridgeHeroContainer({ onReserveClick, children }: BridgeHeroContainerProps) {
  const { motionEnabled } = useMotion();
  const reserve = useReserve();

  const containerRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const [tier, setTier] = useState<TierConfig>(TIER_CONFIGS.D);
  const [sceneReady, setSceneReady] = useState(false);
  const [forceFallback, setForceFallback] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [chapter, setChapter] = useState<ChapterId>("arrival");
  const [progressUi, setProgressUi] = useState(0);
  const [neonFlickered, setNeonFlickered] = useState(false);

  const handleReserve = useCallback(() => {
    if (onReserveClick) {
      onReserveClick();
      return;
    }
    reserve?.openReserve("hero_night");
  }, [onReserveClick, reserve]);

  // Detect WebGL & GPU tier once on client mount
  useEffect(() => {
    setTier(detectPerformanceTier());
  }, []);

  // Pause rendering when hero scrolls off-screen
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px" }
    );

    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Pause rendering when tab is hidden
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const canRun3D = motionEnabled && tier.useWebGL && !forceFallback;

  // Single continuous GSAP ScrollTrigger scrub driving progress 0 -> 1
  useEffect(() => {
    if (!motionEnabled || !containerRef.current) {
      progressRef.current = 1;
      setProgressUi(1);
      setChapter("night");
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(1, self.progress));
          progressRef.current = p;
          setProgressUi(p);
          setChapter(chapterFromProgress(p));
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [motionEnabled]);

  // Trigger ONE soft neon flicker on first arrival to Night chapter
  useEffect(() => {
    if (chapter === "night" && motionEnabled && !neonFlickered) {
      setNeonFlickered(true);
    }
  }, [chapter, motionEnabled, neonFlickered]);

  const handleFallback = useCallback(() => {
    setForceFallback(true);
    setSceneReady(false);
  }, []);

  // Reduced-motion / fallback static Night hero (instant, accessible, zero scroll trap)
  if (!motionEnabled) {
    return (
      <section
        ref={containerRef}
        aria-label="Signature Cafe Delhi Hero"
        className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#0B1D33]"
      >
        <Image
          src="/images/hero-poster.png"
          alt="View of Delhi's Signature Bridge over the Yamuna from Signature Cafe rooftop terrace"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#061222]/92 via-[#0B1D33]/48 to-[#0B1D33]/25"
        />

        {children ? (
          <div className="relative z-10 w-full">{children}</div>
        ) : (
          <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-col items-start px-6 pb-16 pt-28 md:px-12 md:pb-24">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
              {"// AFTER DARK — SIGNATURE"}
            </span>

            <span
              className="mt-2 select-none text-[clamp(3.2rem,8vw,5.8rem)] leading-[0.95] text-[#C9A24B]"
              style={{
                fontFamily: "var(--font-script, 'Pacifico', 'Brush Script MT', cursive)",
                textShadow: "0 0 28px rgba(201,162,75,0.52)",
              }}
            >
              Signature
            </span>

            <h1 className="mt-3 max-w-[16ch] font-serif text-[clamp(2.4rem,5.4vw,4.6rem)] font-normal leading-[1.03] tracking-[-0.02em] text-[#F4EBDA]">
              Tonight, above the Yamuna.
            </h1>

            <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[#F4EBDA]/80 md:text-[16px]">
              {SITE.tagline || "Majnu Ka Tilla’s rooftop table overlooking the river and Signature Bridge."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <GoldButton onClick={handleReserve} ariaLabel="Book your evening at Signature Cafe">
                Book Your Evening
              </GoldButton>
              <BracketLink href="/menu" ariaLabel="Explore Signature Cafe menu">
                Explore Menu
              </BracketLink>
            </div>
          </div>
        )}
      </section>
    );
  }

  // Interactive 240vh Scroll Story
  const arrivalAlpha = progressUi < 0.24 ? 1 : bandOpacity(progressUi, -0.1, 0.30, 0.08);
  const goldenAlpha = bandOpacity(progressUi, 0.32, 0.66, 0.08);
  const nightAlpha = progressUi > 0.74 ? 1 : bandOpacity(progressUi, 0.68, 1.15, 0.08);
  const activeScrim = 0.28 + progressUi * 0.24;

  return (
    <section
      ref={containerRef}
      aria-label="Signature Cafe Delhi — Day to Night Rooftop Story"
      className="relative h-[240vh] w-full bg-[#0B1D33]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0B1D33]">
        {/* Layer 1: Instant LCP Poster (stays mounted as fallback for Tier C/D/Error) */}
        <Image
          src="/images/hero-poster.png"
          alt="Signature Bridge over the Yamuna from Signature Cafe Delhi rooftop terrace"
          fill
          priority
          sizes="100vw"
          className={`object-cover object-center transition-opacity duration-700 ease-out ${
            canRun3D && sceneReady ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Layer 2: Single WebGL Canvas (only mounted on Tier A/B & motion enabled) */}
        {canRun3D && (
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out ${
              sceneReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <BridgeHeroScene
              progressRef={progressRef}
              tier={tier}
              motionEnabled={motionEnabled}
              isActive={isVisible && tabVisible}
              onReady={() => setSceneReady(true)}
              onFallback={handleFallback}
            />
          </div>
        )}

        {/* Layer 3: Subtle editorial contrast scrim deepening toward night */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(6,18,34,${(activeScrim * 0.45).toFixed(
              2
            )}) 0%, rgba(11,29,51,${(activeScrim * 0.25).toFixed(
              2
            )}) 46%, rgba(6,18,34,${(0.68 + progressUi * 0.2).toFixed(2)}) 100%)`,
          }}
        />

        {/* Layer 4: Scroll Story Chapter Overlays */}
        {children && (
          <div
            className={`absolute inset-0 z-10 transition-opacity duration-300 ${
              arrivalAlpha < 0.05 ? "pointer-events-none" : ""
            }`}
            style={{
              opacity: arrivalAlpha,
              transform: `translate3d(0, ${(1 - arrivalAlpha) * -14}px, 0)`,
            }}
            aria-hidden={arrivalAlpha < 0.1}
          >
            {children}
          </div>
        )}

        <div className="relative z-10 mx-auto flex h-full w-full max-w-[1320px] flex-col justify-end px-6 pb-16 pt-28 md:px-12 md:pb-24">
          {/* Chapter 1 — 0.00–0.30 Arrival (hidden when custom hero children are supplied) */}
          {!children && (
            <div
              className={`max-w-[680px] transition-transform duration-300 ease-out ${
                arrivalAlpha < 0.05 ? "pointer-events-none absolute bottom-16 left-6 md:bottom-24 md:left-12" : "relative"
              }`}
              style={{
                opacity: arrivalAlpha,
                transform: `translate3d(0, ${(1 - arrivalAlpha) * 18}px, 0)`,
              }}
              aria-hidden={arrivalAlpha < 0.1}
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
                {"// 04:30 PM — THE ARRIVAL"}
              </span>
              <h1 className="mt-3 max-w-[14ch] font-serif text-[clamp(2.5rem,5.8vw,5.1rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#F4EBDA]">
                Above the river, before the rush.
              </h1>
              <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-[#F4EBDA]/80 md:text-[16px]">
                Majnu Ka Tilla’s rooftop terrace overlooking the Yamuna &amp; Signature Bridge.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <GoldButton onClick={handleReserve} ariaLabel="Book your table">
                  Book a Table
                </GoldButton>
                <BracketLink href="/menu" ariaLabel="Open Signature Cafe menu">
                  Menu
                </BracketLink>
              </div>
            </div>
          )}

          {/* Chapter 2 — 0.30–0.68 Golden Hour */}
          <div
            className="pointer-events-none absolute bottom-16 left-6 right-6 max-w-[680px] md:bottom-24 md:left-12"
            style={{
              opacity: goldenAlpha,
              transform: `translate3d(0, ${(1 - goldenAlpha) * 18}px, 0)`,
            }}
            aria-hidden={goldenAlpha < 0.1}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
              {"// GOLDEN HOUR — THE VIEW"}
            </span>
            <h2 className="mt-3 max-w-[16ch] font-serif text-[clamp(2.35rem,5.4vw,4.7rem)] font-normal leading-[1.03] tracking-[-0.02em] text-[#F4EBDA]">
              Come for the view. Stay for the table.
            </h2>
            <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-[#F4EBDA]/80 md:text-[16px]">
              Amber light across East Delhi. Fairy lights wake overhead as the bridge turns gold.
            </p>
          </div>

          {/* Chapter 3 — 0.68–1.00 After Dark / Night */}
          <div
            className={`absolute bottom-16 left-6 right-6 max-w-[700px] md:bottom-24 md:left-12 ${
              nightAlpha > 0.25 ? "pointer-events-auto" : "pointer-events-none"
            }`}
            style={{
              opacity: nightAlpha,
              transform: `translate3d(0, ${(1 - nightAlpha) * 18}px, 0)`,
            }}
            aria-hidden={nightAlpha < 0.1}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
              {"// AFTER DARK — SIGNATURE"}
            </span>

            <div
              className={`mt-2 select-none text-[clamp(3.1rem,7.8vw,5.6rem)] leading-[0.95] text-[#C9A24B] ${
                neonFlickered ? "signature-neon-once" : ""
              }`}
              style={{
                fontFamily: "var(--font-script, 'Pacifico', 'Brush Script MT', cursive)",
                textShadow:
                  "0 0 18px rgba(201,162,75,0.62), 0 0 42px rgba(201,162,75,0.28)",
              }}
            >
              Signature
            </div>

            <h2 className="mt-2 max-w-[16ch] font-serif text-[clamp(2.2rem,5vw,4.4rem)] font-normal leading-[1.04] tracking-[-0.02em] text-[#F4EBDA]">
              Tonight, above the Yamuna.
            </h2>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <GoldButton
                onClick={handleReserve}
                ariaLabel="Book your evening at Signature Cafe"
              >
                Book Your Evening
              </GoldButton>
              <BracketLink href="/menu" ariaLabel="View full digital menu">
                Explore Menu
              </BracketLink>
            </div>
          </div>
        </div>

        {/* Quiet desktop chapter progress rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-end gap-4 md:flex md:right-10"
        >
          {(
            [
              { id: "arrival", label: "01" },
              { id: "golden", label: "02" },
              { id: "night", label: "03" },
            ] as const
          ).map((step) => {
            const active = chapter === step.id;
            return (
              <div key={step.id} className="flex items-center gap-2.5">
                <span
                  className={`font-mono text-[10px] tracking-[0.18em] transition-colors duration-300 ${
                    active ? "text-[#C9A24B]" : "text-[#F4EBD9]/65"
                  }`}
                >
                  {step.label}
                </span>
                <span
                  className={`block h-px transition-all duration-300 ${
                    active ? "w-7 bg-[#C9A24B]" : "w-3 bg-[#F4EBD9]/50"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Subtle bottom scroll prompt on Arrival only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-5 z-20 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EBD9]/80 transition-opacity duration-300 md:flex md:right-5"
          style={{ opacity: Math.max(0, 1 - progressUi * 4.5) }}
        >
          <span>Scroll to dusk</span>
          <span className="inline-block h-3.5 w-px bg-[#C9A24B]" />
        </div>
      </div>

      {/* Single soft neon flicker on first arrival to Night */}
      <style jsx global>{`
        @keyframes sigNeonOnce {
          0% {
            opacity: 0.45;
          }
          18% {
            opacity: 1;
          }
          28% {
            opacity: 0.62;
          }
          42% {
            opacity: 1;
          }
          100% {
            opacity: 1;
          }
        }
        .signature-neon-once {
          animation: sigNeonOnce 0.72s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
        }
      `}</style>
    </section>
  );
}

export default BridgeHeroContainer;
