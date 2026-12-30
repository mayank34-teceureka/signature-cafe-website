"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Coffee, Sun, Sparkles, Wifi, Music, Utensils } from "lucide-react";
import { useMotion } from "@/components/motion/MotionProvider";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { BracketLink } from "@/components/ui/BracketLink";

interface LiveStatus {
  isOpen: boolean;
  label: string;
  mood: string;
  timeIST: string;
}

function getDelhiStatus(): LiveStatus {
  try {
    const now = new Date();
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      hour12: false,
    }).format(now);
    const timeIST = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(now);
    const hour = Number(hourStr) % 24;

    if (hour >= 8 && hour < 12) {
      return {
        isOpen: true,
        label: "Open now in Delhi",
        mood: "Morning light, espresso & Tibetan breakfast",
        timeIST,
      };
    }
    if (hour >= 12 && hour < 16) {
      return {
        isOpen: true,
        label: "Open now in Delhi",
        mood: "Long lunches — kothey momos, sushi & cold coffee",
        timeIST,
      };
    }
    if (hour >= 16 && hour < 19) {
      return {
        isOpen: true,
        label: "Golden hour approaching",
        mood: "Best light over the Yamuna & Signature Bridge",
        timeIST,
      };
    }
    if (hour >= 19 && hour < 22) {
      return {
        isOpen: true,
        label: "Open till 10:00 PM",
        mood: "Fairy lights on, blue booths glowing, warm fondue",
        timeIST,
      };
    }
    return {
      isOpen: false,
      label: "Opens daily at 8:00 AM",
      mood: "Quiet above the river — first brew starts at dawn",
      timeIST,
    };
  } catch {
    return {
      isOpen: true,
      label: "Open daily 8:00 AM – 10:00 PM",
      mood: "From first breakfast to last fairy light",
      timeIST: "",
    };
  }
}

const RITUALS = [
  {
    time: "08:00",
    period: "Morning",
    title: "Slow coffee & butter tea",
    note: "Quiet terrace tables, sunlit marble, WiFi, and Tibetan breakfast before Majnu Ka Tilla wakes up.",
    icon: Coffee,
    href: "/menu?breakfast=1",
    cta: "Breakfast menu",
  },
  {
    time: "13:00",
    period: "Afternoon",
    title: "One table, every craving",
    note: "Pan-seared kothey momos, veg sushi boat, vodka stracciatella pasta, smash burgers, and tall cold coffees.",
    icon: Sun,
    href: "/menu",
    cta: "Full menu",
  },
  {
    time: "18:30",
    period: "After Dark",
    title: "Fairy lights over the river",
    note: "Watch the Signature Bridge turn gold across the Yamuna with bubbling cheese fondue and brownie shakes.",
    icon: Sparkles,
    href: "/tonight",
    cta: "See tonight",
  },
] as const;

const CAFE_DETAILS = [
  { icon: Utensils, label: "All-day kitchen", value: "Tibetan · Sushi · Pizza · Coffee" },
  { icon: Wifi, label: "Work-friendly mornings", value: "Calm booths & WiFi from 8 AM" },
  { icon: Music, label: "Evenings & weekends", value: "Acoustic mood · check @signaturecafedelhi" },
] as const;

/**
 * Cafe Vibe & Live Delhi Ritual Band:
 * - Warm hospitality storytelling with zero fake reviews/ratings
 * - Real-time Delhi IST cafe open indicator
 * - Scroll-linked smooth reveal & subtle warm lighting accents
 * - 3 editorial day-to-night ritual columns + cafe amenities strip
 */
export function CafeVibeSection() {
  const { motionEnabled } = useMotion();
  const { openReserve } = useReserve();
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<LiveStatus | null>(null);

  useEffect(() => {
    setStatus(getDelhiStatus());
    const id = window.setInterval(() => setStatus(getDelhiStatus()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="cafe-vibe"
      aria-labelledby="cafe-vibe-heading"
      className="relative w-full overflow-hidden border-y border-[#14202E]/10 bg-[#F4EBD9] px-4 py-20 text-[#14202E] md:px-6 md:py-28"
    >
      {/* Subtle warm morning-sun corner glow */}
      <div
        aria-hidden="true"
        className="sig-ambient-drift pointer-events-none absolute -left-24 top-0 h-[48vh] w-[44vw]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(201,162,75,0.12) 0%, rgba(244,235,217,0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        {/* Top live IST cafe status strip */}
        <div
          className="flex flex-col gap-4 border-b border-[#14202E]/15 pb-8 md:flex-row md:items-end md:justify-between"
          style={{
            opacity: visible ? 1 : 0,
            transform: motionEnabled
              ? visible
                ? "translate3d(0, 0, 0)"
                : "translate3d(-24px, 0, 0)"
              : "none",
            transition: "opacity 800ms cubic-bezier(0.16,1,0.3,1), transform 800ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <div className="max-w-[540px] space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B] md:text-[11px]">
              {"// RHYTHM OF THE ROOFTOP"}
            </p>
            <h2
              id="cafe-vibe-heading"
              className="font-display text-[clamp(2.2rem,4.4vw,3.6rem)] font-light leading-[1.03] tracking-[-0.015em] text-[#14202E]"
            >
              From first <em className="italic text-[#C9A24B]">brew</em> to last fairy light.
            </h2>
          </div>

          {/* Live IST status pill (minimal, authentic cafe vibe) */}
          <div className="flex flex-col items-start gap-1.5 border border-[#14202E]/18 bg-[#F4EBD9]/70 px-4 py-3 md:items-end md:text-right">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#013668]">
              <span
                aria-hidden="true"
                className={`inline-block h-2 w-2 ${
                  status?.isOpen !== false ? "bg-[#C9A24B] sig-bokeh-dot" : "bg-[#14202E]/40"
                }`}
                style={{ borderRadius: "9999px" }}
              />
              <span>{status ? status.label : "Open daily 8:00 AM – 10:00 PM"}</span>
              {status?.timeIST ? (
                <span className="text-[#14202E]/50">· {status.timeIST} IST</span>
              ) : null}
            </div>
            <p className="text-[13px] text-[#14202E]/72">
              {status ? status.mood : "Rooftop & indoor seating in Majnu Ka Tilla"}
            </p>
          </div>
        </div>

        {/* 3 Day-to-Night Cafe Ritual Columns — hairline editorial, zero SaaS shadows */}
        <div className="grid grid-cols-1 divide-y divide-[#14202E]/12 md:grid-cols-3 md:divide-x md:divide-y-0">
          {RITUALS.map((r, idx) => {
            const Icon = r.icon;
            return (
              <article
                key={r.time}
                className="group flex flex-col justify-between py-10 md:px-8 md:py-12 md:first:pl-0 md:last:pr-0"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: motionEnabled
                    ? visible
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, 26px, 0)"
                    : "none",
                  transitionProperty: motionEnabled ? "opacity, transform" : "opacity",
                  transitionDuration: motionEnabled ? "850ms" : "300ms",
                  transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                  transitionDelay: motionEnabled ? `${120 + idx * 140}ms` : "0ms",
                }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9A24B]">
                      {r.time} · {r.period}
                    </span>
                    <Icon
                      className="h-4 w-4 text-[#013668]/70 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:text-[#C9A24B]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-6 font-display text-[28px] font-light leading-[1.1] text-[#14202E] md:text-[31px]">
                    {r.title}
                  </h3>
                  <p className="mt-3 max-w-[34ch] text-[14px] leading-[1.68] text-[#14202E]/75">
                    {r.note}
                  </p>
                </div>

                <div className="mt-8">
                  <BracketLink href={r.href} tone="dark">
                    {r.cta}
                  </BracketLink>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cafe essentials hairline footer bar */}
        <div
          className="grid grid-cols-1 gap-6 border-t border-[#14202E]/15 pt-8 sm:grid-cols-3 lg:grid-cols-4 lg:items-center"
          style={{
            opacity: visible ? 1 : 0,
            transition: "opacity 900ms cubic-bezier(0.16,1,0.3,1) 460ms",
          }}
        >
          {CAFE_DETAILS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A24B]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/55">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[#14202E]/85">{item.value}</p>
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center gap-4 sm:col-span-3 lg:col-span-1 lg:justify-end">
            <button
              type="button"
              onClick={() => openReserve("cafe_vibe_band")}
              style={{ borderRadius: "9999px" }}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center bg-[#013668] px-6 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EBD9] transition-colors hover:bg-[#C9A24B] hover:text-[#050A1F]"
            >
              Book a Table
            </button>
            <Link
              href="/menu"
              className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/70 underline-offset-4 hover:text-[#C9A24B] hover:underline"
            >
              Menu →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CafeVibeSection;
