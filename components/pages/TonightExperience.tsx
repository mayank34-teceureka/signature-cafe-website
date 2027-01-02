"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/content/site";
import { CAFE_REELS } from "@/content/reels";
import { useMotion } from "@/components/motion/MotionProvider";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { CableLink } from "@/components/ui/CableLink";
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
} from "@/components/ui/stories-carousel";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

const FAIRY_LIGHTS = Array.from({ length: 15 }, (_, i) => {
  const t = i / 14;
  return { x: 4 + t * 92, y: 10 + Math.sin(t * Math.PI) * 32, i };
});

const TIMELINE = [
  {
    clock: "18:00",
    title: "Golden hour by the rail",
    body: "The leaning steel cables of the Signature Bridge catch the last light while the Yamuna turns amber below.",
  },
  {
    clock: "19:30",
    title: "Blue booths & warm pendants",
    body: "Overhead fairy lights switch on, dark wood slats soften the room, and candlelit tables settle in indoors and out.",
  },
  {
    clock: "21:00",
    title: "Fondue & sweet finish",
    body: "Bubbling cheese fondue, Nutella pancakes, classic tiramisu, and tall peanut butter brownie shakes anchor the table till 10:00 PM.",
  },
] as const;

const NIGHT_PLATES = [
  {
    name: "Cheese Fondue",
    tag: "Shareable Pot",
    image: "/images/plate-cheese-fondue.png",
    alt: "Overhead view of bubbling golden cheese fondue with sourdough and roasted vegetables",
  },
  {
    name: "Nutella Pancakes",
    tag: "Warm Stack",
    image: "/images/plate-nutella-pancakes.png",
    alt: "Overhead view of fluffy pancakes drizzled with Nutella and hazelnuts",
  },
  {
    name: "PB Brownie Shake",
    tag: "Poured Tall",
    image: "/images/plate-pb-brownie-shake.png",
    alt: "Overhead view of peanut butter chocolate brownie shake",
  },
] as const;

export function TonightExperience() {
  const { motionEnabled } = useMotion();
  const { openReserve } = useReserve();
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLElement | null>(null);
  const ruleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const platesRef = useRef<HTMLElement | null>(null);
  const plateRotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nextBgRef = useRef<HTMLDivElement | null>(null);

  const [entered, setEntered] = useState(false);
  const [timelineIn, setTimelineIn] = useState(false);
  const [platesPop, setPlatesPop] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 60);
    const obs: IntersectionObserver[] = [];
    if (timelineRef.current) {
      const io = new IntersectionObserver(
        (e) => {
          if (e.some((x) => x.isIntersecting)) {
            setTimelineIn(true);
            io.disconnect();
          }
        },
        { threshold: 0.1 },
      );
      io.observe(timelineRef.current);
      obs.push(io);
    }
    if (platesRef.current) {
      const io = new IntersectionObserver(
        (e) => {
          if (e.some((x) => x.isIntersecting)) {
            setPlatesPop(true);
            io.disconnect();
          }
        },
        { threshold: 0.1 },
      );
      io.observe(platesRef.current);
      obs.push(io);
    }
    return () => {
      window.clearTimeout(t);
      obs.forEach((o) => o.disconnect());
    };
  }, []);

  useScrollFrame((vh, isMobile) => {
    if (!motionEnabled) return;
    const y = window.scrollY || 0;
    if (heroBgRef.current) {
      const py = Math.min(isMobile ? 40 : 76, y * (isMobile ? 0.08 : 0.13));
      heroBgRef.current.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0) scale(1.06)`;
    }
    if (platesRef.current) {
      const rect = platesRef.current.getBoundingClientRect();
      const p = clamp01((vh - rect.top) / (vh + rect.height));
      plateRotRefs.current.forEach((node, idx) => {
        if (!node) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        node.style.transform = `rotate(${((p * 36 - 16) * dir).toFixed(2)}deg)`;
      });
    }
    if (nextBgRef.current) {
      const rect = nextBgRef.current.getBoundingClientRect();
      const p = clamp01((vh - rect.top) / (vh + rect.height));
      nextBgRef.current.style.transform = `scale(${(1 + p * 0.08).toFixed(4)})`;
    }
  }, motionEnabled);

  return (
    <div className="w-full overflow-x-clip bg-[#061222] text-[#F3EDE2]">
      {/* 1. Twilight Dusk Hero with catenary twinkling fairy lights */}
      <section className="sig-shader-dusk relative flex min-h-[94svh] w-full items-end overflow-hidden bg-[#061222] px-4 pb-12 pt-28 md:px-6 md:pb-16">
        <div ref={heroBgRef} className="absolute inset-0 will-change-transform">
          <Image
            src="/images/gallery-bridge-twilight.jpg"
            alt="Twilight view under the pergola overlooking the illuminated Signature Bridge across the Yamuna"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Twinkling fairy lights */}
        <svg
          viewBox="0 0 100 50"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-14 z-10 h-[96px] w-full md:top-16 md:h-[130px]"
          aria-hidden="true"
        >
          <path
            d="M 0 10 Q 50 48 100 10"
            fill="none"
            stroke="#F3EDE2"
            strokeOpacity={0.28}
            strokeWidth="0.22"
          />
          {FAIRY_LIGHTS.map((b) => (
            <g key={b.i}>
              <circle
                cx={b.x}
                cy={b.y}
                r={1.7}
                fill="#E8A54B"
                className={motionEnabled ? "sig-bokeh-dot" : undefined}
                style={{
                  opacity: 0.34,
                  ["--twinkle-dur" as string]: `${3.2 + (b.i % 4) * 0.8}s`,
                  ["--twinkle-delay" as string]: `${(b.i * 0.28).toFixed(2)}s`,
                }}
              />
              <circle cx={b.x} cy={b.y} r={0.55} fill="#FFE4A6" />
            </g>
          ))}
        </svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,18,34,0.48) 0%, rgba(6,18,34,0.2) 45%, rgba(6,18,34,0.88) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#E8A54B]">
              Tonight · Above the Yamuna
            </p>
            <h1 className="mt-3 max-w-[13ch] font-display text-[clamp(2.8rem,6.6vw,5.6rem)] font-light leading-[0.96] tracking-[-0.02em]">
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    transform: entered || !motionEnabled ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
                    transition: "transform 850ms cubic-bezier(0.16,1,0.3,1)",
                  }}
                >
                  8 AM coffee.
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    transform: entered || !motionEnabled ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
                    transition: "transform 850ms cubic-bezier(0.16,1,0.3,1) 130ms",
                  }}
                >
                  8 PM <em className="italic text-[#E8A54B]">fairy lights.</em>
                </span>
              </span>
            </h1>
          </div>

          <CableLink tone="amber" onClick={() => openReserve("tonight_hero")}>
            Reserve a Table
          </CableLink>
        </div>
      </section>

      {/* 2. Evening Timeline */}
      <section ref={timelineRef} className="w-full bg-[#061222] px-4 py-20 md:px-6 md:py-28">
        <div className="mx-auto max-w-[1180px]">
          <p className="mb-10 text-[11px] uppercase tracking-[0.22em] text-[#7E97A6]">
            How the evening unfolds · Live music announced on {SITE.instagramHandle}
          </p>

          <div className="space-y-2">
            {TIMELINE.map((slot, idx) => (
              <div key={slot.clock} className="py-8">
                <div aria-hidden="true" className="mb-6 h-px w-full bg-[#F3EDE2]/12">
                  <div
                    ref={(el) => {
                      ruleRefs.current[idx] = el;
                    }}
                    className="h-full origin-left bg-[#E8A54B]"
                    style={{
                      transform: timelineIn || !motionEnabled ? "scaleX(1)" : "scaleX(0)",
                      transition: `transform 1050ms cubic-bezier(0.16,1,0.3,1) ${idx * 140}ms`,
                    }}
                  />
                </div>
                <div
                  className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-baseline"
                  style={{
                    opacity: timelineIn || !motionEnabled ? 1 : 0,
                    transform: motionEnabled
                      ? timelineIn
                        ? "translate3d(0,0,0)"
                        : "translate3d(0,22px,0)"
                      : "none",
                    transition: `opacity 680ms ease ${100 + idx * 120}ms, transform 720ms cubic-bezier(0.16,1,0.3,1) ${100 + idx * 120}ms`,
                  }}
                >
                  <span className="font-display text-[42px] font-light leading-none tabular-nums text-[#E8A54B] md:col-span-3 md:text-[52px]">
                    {slot.clock}
                  </span>
                  <h2 className="font-display text-[28px] font-light leading-tight text-[#F3EDE2] md:col-span-4 md:text-[32px]">
                    {slot.title}
                  </h2>
                  <p className="text-[15px] leading-[1.68] text-[#F3EDE2]/74 md:col-span-5">
                    {slot.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. After-Dark Floating Plates Trio */}
      <section
        ref={platesRef}
        className="relative w-full border-y border-[#F3EDE2]/12 bg-[#081629] px-4 py-20 md:px-6 md:py-28"
      >
        <div
          aria-hidden="true"
          className="sig-lantern-breath pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[72vw] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(232,165,75,0.14) 0%, rgba(8,22,41,0) 70%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1380px]">
          <div className="mb-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8A54B]">
                Sweet &amp; Late Finish
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] font-light">
                After-dark <em className="italic text-[#E8A54B]">favourites.</em>
              </h2>
            </div>
            <Link
              href="/menu"
              data-cursor="OPEN"
              className="inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] text-[#E8A54B] hover:opacity-75"
            >
              ( Browse Menu )
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
            {NIGHT_PLATES.map((plate, idx) => (
              <Link
                key={plate.name}
                href="/menu"
                data-cursor="TASTE"
                className="group flex flex-col items-center text-center"
                style={{
                  opacity: platesPop || !motionEnabled ? 1 : 0,
                  transform: motionEnabled
                    ? platesPop
                      ? "translate3d(0,0,0) scale(1)"
                      : "translate3d(0,38px,0) scale(0.82)"
                    : "none",
                  transition: `opacity 680ms cubic-bezier(0.16,1,0.3,1) ${idx * 100}ms, transform 860ms cubic-bezier(0.34,1.56,0.64,1) ${idx * 100}ms`,
                }}
              >
                <div className="relative aspect-square w-full max-w-[320px]">
                  <div
                    ref={(el) => {
                      plateRotRefs.current[idx] = el;
                    }}
                    className="relative h-full w-full will-change-transform"
                  >
                    <Image
                      src={plate.image}
                      alt={plate.alt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 80vw, 28vw"
                      className="object-contain object-center drop-shadow-[0_26px_34px_rgba(0,0,0,0.75)] transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                  </div>
                </div>
                <p className="mt-4 text-[10px] uppercase tracking-[0.22em] text-[#E8A54B]">
                  {plate.tag}
                </p>
                <h3 className="mt-1 font-display text-[28px] font-light text-[#F3EDE2]">
                  {plate.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Evening Stories Strip (21st.dev Stories Carousel) */}
      <section className="w-full bg-[#061222] px-4 py-16 md:px-6 md:py-24">
        <div className="mx-auto max-w-[1380px]">
          <div className="mb-6 flex items-end justify-between gap-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#7E97A6]">
              From {SITE.instagramHandle}
            </p>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center text-[11px] uppercase tracking-[0.2em] text-[#E8A54B] hover:opacity-75"
            >
              ( Follow )
            </a>
          </div>
          <Stories>
            <StoriesContent>
              {CAFE_REELS.map((reel) => (
                <a
                  key={reel.id}
                  href={reel.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Story className="aspect-[3/4] w-[196px] sm:w-[220px]">
                    <StoryImage src={reel.poster} alt={reel.posterAlt} loading="lazy" />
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
                      <StoryAuthorName>{reel.title}</StoryAuthorName>
                    </StoryAuthor>
                  </Story>
                </a>
              ))}
            </StoriesContent>
          </Stories>
        </div>
      </section>

      {/* 5. Closing night reserve banner */}
      <section className="relative flex min-h-[70svh] w-full items-center overflow-hidden bg-[#061222] px-4 md:px-6">
        <div ref={nextBgRef} className="absolute inset-0 will-change-transform">
          <Image
            src="/images/conversion-night.png"
            alt="Night rooftop table lit by a brass lantern overlooking the illuminated Signature Bridge"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#061222]/55" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8A54B]">
              Open daily · {SITE.hours.display}
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.4rem,5vw,4rem)] font-light">
              Save yourself the corner seat.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-8">
            <CableLink tone="amber" onClick={() => openReserve("tonight_footer")}>
              Reserve a Table
            </CableLink>
            <Link
              href="/visit"
              data-cursor="OPEN"
              className="inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] text-[#F3EDE2] hover:text-[#E8A54B]"
            >
              ( Plan Visit )
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
