"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotion } from "@/components/motion/MotionProvider";
import { CableLink } from "@/components/ui/CableLink";
import { clamp01, useScrollFrame } from "@/lib/useScrollProgress";

const KITCHEN_PLATES = [
  {
    name: "Kothey Momos",
    tag: "Pan-Seared Classic",
    image: "/images/plate-kothey-momos.png",
    alt: "Overhead view of crisp pan-seared Tibetan kothey momos with red chili chutney",
  },
  {
    name: "Veg Sushi Boat",
    tag: "Hand-Rolled",
    image: "/images/plate-veg-sushi-boat.png",
    alt: "Overhead view of avocado cucumber and tempura crunch vegetarian sushi rolls",
  },
  {
    name: "Vodka Stracciatella Pasta",
    tag: "Creamy Finish",
    image: "/images/plate-vodka-pasta.png",
    alt: "Overhead view of pink vodka tomato rigatoni topped with fresh stracciatella",
  },
  {
    name: "Lamb Smash Burger",
    tag: "Off the Griddle",
    image: "/images/plate-lamb-smash-burger.png",
    alt: "Overhead view of crispy-edged lamb smash burger with golden fries",
  },
  {
    name: "Cheese Fondue",
    tag: "Shareable Pot",
    image: "/images/plate-cheese-fondue.png",
    alt: "Overhead view of bubbling golden cheese fondue with sourdough and roasted vegetables",
  },
  {
    name: "Tibetan Breakfast",
    tag: "From 8:00 AM",
    image: "/images/plate-tibetan-breakfast.png",
    alt: "Overhead view of Tibetan flatbread, scrambled eggs, roasted tomatoes, and chili chutney",
  },
] as const;

const RHYTHM = [
  { time: "08:00 AM", title: "Breakfast & Butter Tea", note: "All-day Himalayan morning plates, warm balep, espresso, and quiet sunlit booths." },
  { time: "12:30 PM", title: "Table Shares & Cold Coffee", note: "Kothey momos, hand-rolled veg sushi, wood-fired pizza, and smash burgers sent together." },
  { time: "07:00 PM", title: "Fondue & Sweet Finish", note: "Bubbling cheese fondue, Nutella pancakes, classic tiramisu, and tall brownie shakes until 10 PM." },
] as const;

export function KitchenExperience() {
  const { motionEnabled } = useMotion();
  const heroBgRef = useRef<HTMLDivElement | null>(null);
  const tickerRef = useRef<HTMLDivElement | null>(null);
  const pairRef = useRef<HTMLElement | null>(null);
  const platesRef = useRef<HTMLElement | null>(null);
  const plateRotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nextBgRef = useRef<HTMLDivElement | null>(null);

  const [entered, setEntered] = useState(false);
  const [pairPop, setPairPop] = useState(false);
  const [platesPop, setPlatesPop] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 60);
    const obs: IntersectionObserver[] = [];
    if (pairRef.current) {
      const io = new IntersectionObserver(
        (e) => {
          if (e.some((x) => x.isIntersecting)) {
            setPairPop(true);
            io.disconnect();
          }
        },
        { threshold: 0.1 },
      );
      io.observe(pairRef.current);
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
        { threshold: 0.08 },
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
      const py = Math.min(isMobile ? 36 : 72, y * (isMobile ? 0.07 : 0.12));
      heroBgRef.current.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0) scale(1.06)`;
    }
    if (tickerRef.current) {
      const rect = tickerRef.current.getBoundingClientRect();
      const p = clamp01((vh - rect.top) / (vh + rect.height));
      tickerRef.current.style.transform = `translate3d(${(-p * (isMobile ? 28 : 20)).toFixed(2)}%, 0, 0)`;
    }
    if (platesRef.current) {
      const rect = platesRef.current.getBoundingClientRect();
      const p = clamp01((vh - rect.top) / (vh + rect.height));
      plateRotRefs.current.forEach((node, idx) => {
        if (!node) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        node.style.transform = `rotate(${((p * 34 - 14) * dir).toFixed(2)}deg)`;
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
      {/* 1. Hero */}
      <section className="relative flex min-h-[92svh] w-full items-end overflow-hidden bg-[#061222] px-4 pb-12 pt-28 md:px-6 md:pb-16">
        <div ref={heroBgRef} className="absolute inset-0 will-change-transform">
          <Image
            src="/images/chapter-kitchen.png"
            alt="Overhead spread of kothey momos, sushi, butter tea, and cold coffee on cream marble"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,18,34,0.45) 0%, rgba(6,18,34,0.22) 45%, rgba(6,18,34,0.85) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#E8A54B]">
              The Kitchen · All-Day Table
            </p>
            <h1 className="mt-3 max-w-[14ch] font-display text-[clamp(2.8rem,6.6vw,5.6rem)] font-light leading-[0.96] tracking-[-0.02em]">
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    transform: entered || !motionEnabled ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
                    transition: "transform 850ms cubic-bezier(0.16,1,0.3,1)",
                  }}
                >
                  Many kitchens.
                </span>
              </span>
              <span className="block overflow-hidden">
                <span
                  className="block"
                  style={{
                    transform: entered || !motionEnabled ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
                    transition: "transform 850ms cubic-bezier(0.16,1,0.3,1) 120ms",
                  }}
                >
                  One <em className="italic text-[#E8A54B]">marble table.</em>
                </span>
              </span>
            </h1>
          </div>
          <CableLink href="/menu" tone="amber">
            Open Digital Menu
          </CableLink>
        </div>
      </section>

      {/* 2. Steamer craft pair with elastic photo-pop */}
      <section ref={pairRef} className="w-full bg-[#F3EDE2] px-4 py-20 text-[#14202E] md:px-6 md:py-28">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 items-center gap-12 md:grid-cols-12">
          <figure
            data-cursor="VIEW"
            className="md:col-span-5"
            style={{
              opacity: pairPop || !motionEnabled ? 1 : 0,
              transform: motionEnabled
                ? pairPop
                  ? "translate3d(0,0,0) scale(1) rotate(0deg)"
                  : "translate3d(0,36px,0) scale(0.84) rotate(-2deg)"
                : "none",
              transition: "opacity 680ms cubic-bezier(0.16,1,0.3,1), transform 880ms cubic-bezier(0.34,1.56,0.64,1)",
            }}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#061222]">
              <Image
                src="/images/kitchen-steam-momos.jpg"
                alt="Hot steamed Tibetan momos inside a bamboo steamer beside red sesame chili chutney"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 42vw"
                className="object-cover object-center transition-transform duration-700 hover:scale-[1.04]"
              />
            </div>
            <figcaption className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#5B7482]">
              From the steamer · Handmade daily
            </figcaption>
          </figure>

          <div className="space-y-10 md:col-span-7 md:pl-8">
            <div className="max-w-[540px]">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#8F570A]">
                01 · Nobody Compromises
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-light leading-[1.06]">
                Every craving arrives together.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.72] text-[#14202E]/76">
                Tibetan butter tea beside cold espresso. Crisp kothey momos next to hand-rolled
                veg sushi, pink vodka stracciatella pasta, wood-fired pizza, and lacy smash burgers.
              </p>
            </div>

            <div className="divide-y divide-[#14202E]/14 border-y border-[#14202E]/14">
              {RHYTHM.map((row, idx) => (
                <div
                  key={row.time}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
                  style={{
                    opacity: pairPop || !motionEnabled ? 1 : 0,
                    transform: motionEnabled
                      ? pairPop
                        ? "translate3d(0,0,0)"
                        : "translate3d(0,18px,0)"
                      : "none",
                    transition: `opacity 600ms ease ${140 + idx * 90}ms, transform 600ms cubic-bezier(0.16,1,0.3,1) ${140 + idx * 90}ms`,
                  }}
                >
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#8F570A] sm:col-span-3">
                    {row.time}
                  </span>
                  <div className="sm:col-span-9">
                    <h3 className="font-display text-[24px] font-light leading-tight">
                      {row.title}
                    </h3>
                    <p className="mt-1 text-[14px] text-[#14202E]/72">{row.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sideways velocity band */}
      <div
        data-cursor="DRIFT"
        className="w-full overflow-hidden border-y border-[#F3EDE2]/12 bg-[#061222] py-8 select-none md:py-10"
      >
        <div
          ref={tickerRef}
          className="flex w-max whitespace-nowrap font-display text-[clamp(2.2rem,5.4vw,4.4rem)] font-light text-[#F3EDE2]/80 will-change-transform"
        >
          {[0, 1, 2].map((k) => (
            <span key={k} className="inline-flex items-center" aria-hidden={k > 0}>
              <span className="pr-8">Steamed</span>
              <span className="pr-8 italic text-[#E8A54B]">Pan-Seared</span>
              <span className="pr-8">Hand-Rolled</span>
              <span className="pr-8 italic text-[#E8A54B]">Wood-Fired</span>
              <span className="pr-8">Poured Cold</span>
              <span className="pr-8 text-[#E8A54B]">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* 4. Floating overhead cutout plates grid with elastic pop & scroll rotation */}
      <section ref={platesRef} className="w-full bg-[#061222] px-4 py-20 md:px-6 md:py-28">
        <div className="mx-auto max-w-[1380px]">
          <div className="mb-14 flex flex-col justify-between gap-4 border-b border-[#F3EDE2]/12 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8A54B]">
                02 · Overhead Selection
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] font-light">
                Signature plates, <em className="italic text-[#E8A54B]">top view.</em>
              </h2>
            </div>
            <Link
              href="/menu"
              data-cursor="OPEN"
              className="inline-flex min-h-[44px] items-center text-[12px] uppercase tracking-[0.2em] text-[#E8A54B] hover:opacity-75"
            >
              ( View Full Menu )
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {KITCHEN_PLATES.map((plate, idx) => (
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
                      : "translate3d(0,36px,0) scale(0.82)"
                    : "none",
                  transition: `opacity 640ms cubic-bezier(0.16,1,0.3,1) ${idx * 75}ms, transform 840ms cubic-bezier(0.34,1.56,0.64,1) ${idx * 75}ms`,
                }}
              >
                <div className="relative flex aspect-square w-full max-w-[320px] items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[10%] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      borderRadius: "9999px",
                      background:
                        "radial-gradient(circle, rgba(232,165,75,0.2) 0%, rgba(232,165,75,0) 68%)",
                    }}
                  />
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
                      sizes="(max-width: 640px) 80vw, (max-width: 1024px) 42vw, 28vw"
                      className="object-contain object-center drop-shadow-[0_24px_32px_rgba(0,0,0,0.72)] transition-transform duration-700 group-hover:scale-[1.06]"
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

      {/* 5. Next chapter banner */}
      <section className="relative flex min-h-[70svh] w-full items-center overflow-hidden bg-[#061222] px-4 md:px-6">
        <div ref={nextBgRef} className="absolute inset-0 will-change-transform">
          <Image
            src="/images/chapter-tonight.png"
            alt="Deep blue booths, dark wood slat ceiling, and warm evening light inside Signature Cafe Delhi"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#061222]/55" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#F3EDE2]/85">
            Next Chapter · Tonight
          </span>
          <Link
            href="/tonight"
            data-cursor="OPEN"
            className="inline-flex min-h-[44px] items-center text-[13px] uppercase tracking-[0.22em] text-[#E8A54B] hover:opacity-75"
          >
            ( Explore Tonight )
          </Link>
        </div>
      </section>
    </div>
  );
}
