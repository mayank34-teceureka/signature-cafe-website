"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, X, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { CAFE_REELS, type ReelItem } from "@/content/reels";
import { SITE } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { trackEvent } from "@/lib/analytics";
import {
  Stories,
  StoriesContent,
  Story,
  StoryAuthor,
  StoryAuthorImage,
  StoryAuthorName,
  StoryImage,
  StoryOverlay,
  StoryTitle,
  StoryVideo,
} from "@/components/ui/stories-carousel";

const STORY_DURATION_MS = 6500;

/**
 * Dynamic Instagram Reels Showcase combining two 21st.dev patterns:
 *  - `Video Accordion` (id 53567): vertical expanding video rails on hover/tap/arrow keys.
 *  - `Story Player` (id 52914): full-screen vertical story lightbox with segmented progress bars,
 *    tap left/right navigation, play/pause, and Escape dismissal.
 *
 * Plays native `<video>` automatically if cafe-owned MP4s are configured in `content/reels.ts`.
 * Until then, plays smooth Ken Burns cinema previews and links directly to `@signaturecafedelhi`.
 */
export function InstagramReelsShowcase() {
  const { motionEnabled } = useMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyPaused, setStoryPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [entered, setEntered] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const mobileReelStripRef = useRef<HTMLDivElement | null>(null);
  const lastStoryTickRef = useRef<number>(0);

  const handleMobileReelScroll = () => {
    const el = mobileReelStripRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < el.children.length; i++) {
      const card = el.children[i] as HTMLElement;
      const dist = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
      if (dist < best) {
        best = dist;
        nearest = i;
      }
    }
    if (nearest !== activeIdx) setActiveIdx(nearest);
  };

  const jumpToMobileReel = (idx: number) => {
    const el = mobileReelStripRef.current;
    if (!el) return;
    const card = el.children[idx] as HTMLElement | undefined;
    if (!card) return;
    el.scrollTo({
      left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2,
      behavior: motionEnabled ? "smooth" : "auto",
    });
    setActiveIdx(idx);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const openStory = useCallback((idx: number) => {
    setActiveIdx(idx);
    setProgress(0);
    setStoryPaused(false);
    setStoryOpen(true);
    trackEvent("instagram_click", { source: "reels_story_open" });
  }, []);

  const closeStory = useCallback(() => {
    setStoryOpen(false);
    setProgress(0);
  }, []);

  const nextStory = useCallback(() => {
    setProgress(0);
    setActiveIdx((prev) => (prev + 1) % CAFE_REELS.length);
  }, []);

  const prevStory = useCallback(() => {
    setProgress(0);
    setActiveIdx((prev) => (prev - 1 + CAFE_REELS.length) % CAFE_REELS.length);
  }, []);

  // Keyboard controls for story lightbox
  useEffect(() => {
    if (!storyOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeStory();
      else if (e.key === "ArrowRight") nextStory();
      else if (e.key === "ArrowLeft") prevStory();
      else if (e.key === " ") {
        e.preventDefault();
        setStoryPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [storyOpen, closeStory, nextStory, prevStory]);

  // Smooth segmented progress bar inside full-screen Story Player
  useEffect(() => {
    if (!storyOpen || storyPaused || !motionEnabled) return;
    let raf = 0;
    lastStoryTickRef.current = performance.now();

    const tick = (now: number) => {
      const dt = now - lastStoryTickRef.current;
      lastStoryTickRef.current = now;
      setProgress((prev) => {
        const next = prev + dt / STORY_DURATION_MS;
        if (next >= 1) {
          setActiveIdx((i) => (i + 1) % CAFE_REELS.length);
          return 0;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [storyOpen, storyPaused, motionEnabled, activeIdx]);

  const activeReel: ReelItem = CAFE_REELS[activeIdx];
  const hasRealVideos = CAFE_REELS.some((r) => Boolean(r.videoSrc));

  const onRailKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % CAFE_REELS.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + CAFE_REELS.length) % CAFE_REELS.length);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="reels"
      aria-labelledby="reels-heading"
      className="relative w-full overflow-hidden border-y border-[#F3EDE2]/12 bg-[#061222] px-4 py-20 text-[#F3EDE2] md:px-6 md:py-28"
    >
      <div className="mx-auto max-w-[1400px]">
        {/* Header row */}
        <div
          className="mb-10 flex flex-col justify-between gap-5 border-b border-[#F3EDE2]/12 pb-8 md:mb-12 md:flex-row md:items-end"
          style={{
            opacity: entered || !motionEnabled ? 1 : 0,
            transform: motionEnabled
              ? entered
                ? "translate3d(0,0,0)"
                : "translate3d(0,20px,0)"
              : "none",
            transition:
              "opacity 700ms cubic-bezier(0.16,1,0.3,1), transform 700ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <div className="max-w-[560px]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8A54B]">
              In Motion · {SITE.instagramHandle}
            </p>
            <h2
              id="reels-heading"
              className="mt-3 font-display text-[clamp(2.3rem,4.6vw,4rem)] font-light leading-[1.0] tracking-[-0.02em]"
            >
              Moments from the{" "}
              <em className="italic text-[#E8A54B]">rooftop.</em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[12px] uppercase tracking-[0.18em]">
            <button
              type="button"
              onClick={() => openStory(activeIdx)}
              data-cursor="OPEN"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[#E8A54B] transition-opacity hover:opacity-75"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ( Play Story )
            </button>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("instagram_click", { source: "reels_header" })}
              data-cursor="OPEN"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[#F3EDE2]/82 transition-colors hover:text-[#E8A54B]"
            >
              ( Follow on Instagram )
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Desktop: Expanding Video Accordion Rails (21st.dev 53567 pattern) */}
        <div
          role="tablist"
          aria-label="Rooftop reel highlights"
          onKeyDown={onRailKeyDown}
          className="hidden h-[560px] w-full gap-2 md:flex lg:h-[620px]"
        >
          {CAFE_REELS.map((reel, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={reel.id}
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                onMouseEnter={() => setActiveIdx(idx)}
                onFocus={() => setActiveIdx(idx)}
                onClick={() => openStory(idx)}
                data-cursor={isActive ? "VIEW" : "OPEN"}
                className="group relative h-full cursor-pointer overflow-hidden border border-[#F3EDE2]/12 bg-[#081629]"
                style={{
                  flex: isActive ? "3.4 1 0%" : "0.72 1 0%",
                  transition: "flex 680ms cubic-bezier(0.16, 1, 0.3, 1), border-color 350ms ease",
                  borderColor: isActive ? "rgba(232,165,75,0.45)" : "rgba(243,237,226,0.12)",
                }}
              >
                {/* Native video if cafe supplies MP4, otherwise smooth Ken Burns preview */}
                {reel.videoSrc && isActive && motionEnabled ? (
                  <video
                    src={reel.videoSrc}
                    poster={reel.poster}
                    muted
                    loop
                    playsInline
                    autoPlay
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="absolute inset-0">
                    <Image
                      src={reel.poster}
                      alt={reel.posterAlt}
                      fill
                      loading="eager"
                      sizes={isActive ? "55vw" : "18vw"}
                      className={`object-cover object-center transition-all duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive
                          ? motionEnabled
                            ? "sig-hero-zoom opacity-100 brightness-100"
                            : "opacity-100"
                          : "scale-105 opacity-60 brightness-80 group-hover:opacity-80"
                      }`}
                    />
                  </div>
                )}

                {/* Gradient scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: isActive
                      ? "linear-gradient(180deg, rgba(6,18,34,0.35) 0%, rgba(6,18,34,0.08) 45%, rgba(6,18,34,0.88) 100%)"
                      : "linear-gradient(180deg, rgba(6,18,34,0.6) 0%, rgba(6,18,34,0.75) 100%)",
                  }}
                />

                {/* Top index + play hint */}
                <div className="relative z-10 flex items-center justify-between p-5 text-[10px] uppercase tracking-[0.22em]">
                  <span className={isActive ? "text-[#E8A54B]" : "text-[#F3EDE2]/60"}>
                    {reel.index}
                  </span>
                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 text-[#F3EDE2]/85">
                      <span
                        className="h-1.5 w-1.5 bg-[#E8A54B] sig-bokeh-dot"
                        style={{ borderRadius: "9999px" }}
                      />
                      {reel.videoSrc ? "Playing" : "Preview"} · {reel.duration}
                    </span>
                  ) : null}
                </div>

                {/* Collapsed vertical label */}
                {!isActive ? (
                  <div className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center">
                    <span
                      className="whitespace-nowrap text-[11px] uppercase tracking-[0.24em] text-[#F3EDE2]/78"
                      style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                    >
                      {reel.title}
                    </span>
                  </div>
                ) : (
                  <div className="absolute inset-x-0 bottom-0 z-10 flex min-w-[320px] items-end justify-between gap-6 p-7">
                    <div className="max-w-[380px]">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#E8A54B]">
                        {reel.tag}
                      </p>
                      <h3 className="mt-2 whitespace-nowrap font-display text-[36px] font-light leading-[1.04] text-[#F3EDE2] lg:text-[42px]">
                        {reel.title}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.55] text-[#F3EDE2]/78">
                        {reel.subtitle}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#E8A54B]/70 bg-[#061222]/70 text-[#E8A54B] backdrop-blur-sm transition-colors group-hover:bg-[#E8A54B] group-hover:text-[#061222]"
                      style={{ borderRadius: "9999px" }}
                    >
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile: Vertical 9:14 snap-swipe reel strip with full live badge & dots parity */}
        <div
          ref={mobileReelStripRef}
          onScroll={handleMobileReelScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[12vw] pb-2 md:hidden"
        >
          {CAFE_REELS.map((reel, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={reel.id}
                type="button"
                onClick={() => openStory(idx)}
                className="group relative aspect-[9/14] w-[72vw] max-w-[290px] shrink-0 snap-center overflow-hidden border bg-[#081629] text-left transition-all duration-300"
                style={{
                  borderColor: isActive ? "rgba(232,165,75,0.65)" : "rgba(243,237,226,0.14)",
                  transform: isActive ? "scale(1)" : "scale(0.94)",
                  opacity: isActive ? 1 : 0.72,
                }}
              >
                {reel.videoSrc && motionEnabled ? (
                  <video
                    src={reel.videoSrc}
                    poster={reel.poster}
                    muted
                    loop
                    playsInline
                    autoPlay
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <Image
                    src={reel.poster}
                    alt={reel.posterAlt}
                    fill
                    loading="eager"
                    sizes="72vw"
                    className={`object-cover object-center ${motionEnabled && isActive ? "sig-hero-zoom" : ""}`}
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,18,34,0.42) 0%, rgba(6,18,34,0.08) 45%, rgba(6,18,34,0.9) 100%)",
                  }}
                />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-[#E8A54B]">{reel.index} · {reel.tag}</span>
                  <span className="inline-flex items-center gap-1.5 text-[#F3EDE2]/85">
                    {isActive ? (
                      <span
                        className="h-1.5 w-1.5 bg-[#E8A54B] sig-bokeh-dot"
                        style={{ borderRadius: "9999px" }}
                      />
                    ) : null}
                    {reel.videoSrc ? "Playing" : "Preview"} · {reel.duration}
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span
                    aria-hidden="true"
                    className="mb-3 inline-flex h-10 w-10 items-center justify-center border border-[#E8A54B]/70 bg-[#061222]/65 text-[#E8A54B]"
                    style={{ borderRadius: "9999px" }}
                  >
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  </span>
                  <h3 className="font-display text-[26px] font-light leading-[1.06] text-[#F3EDE2]">
                    {reel.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[#F3EDE2]/78">
                    {reel.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile reel position dots */}
        <div className="mt-3 flex items-center justify-center gap-1.5 md:hidden" aria-label="Reel position">
          {CAFE_REELS.map((reel, idx) => (
            <button
              key={reel.id}
              type="button"
              onClick={() => jumpToMobileReel(idx)}
              aria-label={`Focus ${reel.title}`}
              className="flex min-h-[44px] cursor-pointer items-center py-2"
            >
              <span
                className={`block h-[2px] transition-all duration-300 ${
                  idx === activeIdx ? "w-6 bg-[#E8A54B]" : "w-2 bg-[#F3EDE2]/25"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Quick Stories Carousel (`21st.dev` @haydenbleasel component) supporting #t= timestamp video URLs */}
        <div className="mt-12 border-t border-[#F3EDE2]/12 pt-8">
          <div className="mb-4 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#7E97A6]">
            <span>Quick Stories · Hover or tap to play</span>
            <span className="text-[#E8A54B]">{SITE.instagramHandle}</span>
          </div>

          <Stories>
            <StoriesContent>
              {CAFE_REELS.map((reel, idx) => (
                <Story
                  key={`story-carousel-${reel.id}`}
                  onClick={() => openStory(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openStory(idx);
                    }
                  }}
                  className="aspect-[3/4] w-[196px] backdrop-blur-sm sm:w-[208px]"
                >
                  {reel.videoSrc ? (
                    <StoryVideo src={reel.videoSrc} poster={reel.poster} />
                  ) : (
                    <StoryImage src={reel.poster} alt={reel.posterAlt} loading="lazy" />
                  )}
                  <StoryOverlay side="top" className="h-16" />
                  <StoryTitle>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#E8A54B]">
                      {reel.index} · {reel.tag}
                    </span>
                  </StoryTitle>
                  <StoryOverlay side="bottom" />
                  <StoryAuthor>
                    <StoryAuthorImage
                      src="/images/signature-cafe-logo-cream.png"
                      name={SITE.name}
                      fallback="SC"
                    />
                    <div className="min-w-0">
                      <StoryAuthorName className="block text-[#F3EDE2]">
                        {reel.title}
                      </StoryAuthorName>
                      <span className="block truncate text-[10px] text-[#F3EDE2]/65">
                        {reel.duration} · {SITE.instagramHandle}
                      </span>
                    </div>
                  </StoryAuthor>
                </Story>
              ))}
            </StoriesContent>
          </Stories>
        </div>

        {/* Honest transparent source note */}
        <div className="mt-6 flex flex-col justify-between gap-2 text-[11px] uppercase tracking-[0.16em] text-[#7E97A6] sm:flex-row sm:items-center">
          <span>
            {hasRealVideos
              ? "Official reels playing muted — tap any frame for Story view."
              : "Animated editorial previews — add cafe-owned MP4 exports to play native Reels inline."}
          </span>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("instagram_click", { source: "reels_footer" })}
            className="text-[#E8A54B] transition-opacity hover:opacity-75"
          >
            Watch Reels on {SITE.instagramHandle} →
          </a>
        </div>
      </div>

      {/* Full-Screen Instagram-Style Story Player Lightbox (21st.dev 52914 pattern) */}
      {storyOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeReel.title} story player`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#061222]/96 px-3 py-6 backdrop-blur-md"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={closeStory}
            aria-label="Close story player"
            className="absolute right-4 top-4 z-30 flex h-11 w-11 cursor-pointer items-center justify-center border border-[#F3EDE2]/20 bg-[#061222]/70 text-[#F3EDE2] transition-colors hover:border-[#E8A54B] hover:text-[#E8A54B]"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Previous / Next desktop arrows */}
          <button
            type="button"
            onClick={prevStory}
            aria-label="Previous reel"
            className="hidden h-12 w-12 cursor-pointer items-center justify-center border border-[#F3EDE2]/18 text-[#F3EDE2]/80 transition-colors hover:border-[#E8A54B] hover:text-[#E8A54B] md:mr-6 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Vertical 9:16 Story Frame */}
          <div className="relative h-full max-h-[84svh] w-full max-w-[430px] overflow-hidden border border-[#F3EDE2]/18 bg-[#081629]">
            {/* Segmented progress bars */}
            <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5" aria-hidden="true">
              {CAFE_REELS.map((r, i) => {
                const fill =
                  i < activeIdx ? 1 : i === activeIdx ? (motionEnabled ? progress : 1) : 0;
                return (
                  <div key={r.id} className="h-[2px] flex-1 bg-[#F3EDE2]/25 overflow-hidden">
                    <div
                      className="h-full origin-left bg-[#E8A54B]"
                      style={{ transform: `scaleX(${fill.toFixed(4)})` }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Header inside story */}
            <div className="absolute inset-x-4 top-7 z-20 flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
              <span className="text-[#F3EDE2]">{SITE.instagramHandle}</span>
              <button
                type="button"
                onClick={() => setStoryPaused((p) => !p)}
                aria-label={storyPaused ? "Resume story" : "Pause story"}
                className="flex h-11 w-11 cursor-pointer items-center justify-center text-[#F3EDE2]/85 hover:text-[#E8A54B]"
              >
                {storyPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
              </button>
            </div>

            {/* Media */}
            {activeReel.videoSrc ? (
              <video
                key={activeReel.id}
                src={activeReel.videoSrc}
                poster={activeReel.poster}
                muted
                loop
                playsInline
                autoPlay={!storyPaused}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <Image
                key={activeReel.id}
                src={activeReel.poster}
                alt={activeReel.posterAlt}
                fill
                sizes="430px"
                className={`object-cover object-center ${
                  motionEnabled && !storyPaused ? "sig-hero-zoom" : ""
                }`}
              />
            )}

            {/* Tap left/right zones for effortless phone navigation */}
            <button
              type="button"
              onClick={prevStory}
              aria-label="Previous story"
              className="absolute inset-y-16 left-0 z-10 w-1/3 cursor-pointer"
            />
            <button
              type="button"
              onClick={nextStory}
              aria-label="Next story"
              className="absolute inset-y-16 right-0 z-10 w-2/3 cursor-pointer"
            />

            {/* Bottom caption & direct Instagram link */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 pt-24"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6,18,34,0) 0%, rgba(6,18,34,0.88) 100%)",
              }}
            >
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#E8A54B]">
                {activeReel.index} / {String(CAFE_REELS.length).padStart(2, "0")} · {activeReel.tag}
              </p>
              <h3 className="mt-1.5 font-display text-[32px] font-light leading-[1.04] text-[#F3EDE2]">
                {activeReel.title}
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.5] text-[#F3EDE2]/80">
                {activeReel.subtitle}
              </p>

              <a
                href={activeReel.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("instagram_click", { source: "reels_lightbox" })}
                className="pointer-events-auto mt-4 inline-flex min-h-[44px] items-center gap-2 border border-[#E8A54B]/70 bg-[#061222]/80 px-5 text-[11px] uppercase tracking-[0.2em] text-[#E8A54B] transition-colors hover:bg-[#E8A54B] hover:text-[#061222]"
              >
                Open on Instagram
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={nextStory}
            aria-label="Next reel"
            className="hidden h-12 w-12 cursor-pointer items-center justify-center border border-[#F3EDE2]/18 text-[#F3EDE2]/80 transition-colors hover:border-[#E8A54B] hover:text-[#E8A54B] md:ml-6 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      ) : null}
    </section>
  );
}

export default InstagramReelsShowcase;
