"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SIGNATURE_PLATES } from "@/content/site";
import { trackEvent } from "@/lib/analytics";
import { SideReveal } from "@/components/motion/SideReveal";
import { useMotion } from "@/components/motion/MotionProvider";
import { BracketLink } from "@/components/ui/BracketLink";

function PlateTiltCard({
  href,
  src,
  alt,
  name,
  onClick,
}: {
  href: string;
  src: string;
  alt: string;
  name: string;
  onClick: () => void;
}) {
  const { motionEnabled } = useMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!motionEnabled || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5.5, ry: px * 5.5 });
  };

  return (
    <Link
      href={href}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform:
          motionEnabled && (tilt.rx !== 0 || tilt.ry !== 0)
            ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : "perspective(900px) rotateX(0deg) rotateY(0deg)",
        transition: "transform 280ms cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className="relative block aspect-[4/5] w-full overflow-hidden rounded-none bg-[#0B1D33]"
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
      />
      <span className="sr-only">Browse {name} in the menu</span>
    </Link>
  );
}

export function SignaturePlatesSection() {
  return (
    <section
      id="signature-plates"
      aria-labelledby="signature-plates-heading"
      className="w-full bg-[#F4EBD9] px-4 py-24 text-[#14202E] md:px-6 md:py-32"
    >
      <div className="mb-14 flex flex-col gap-6 border-b border-[#14202E]/15 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[520px] space-y-3">
          <SideReveal direction="left" distance={30}>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
              {"// SIGNATURE PLATES"}
            </p>
          </SideReveal>
          <SideReveal direction="left" distance={50} delay={90}>
            <h2
              id="signature-plates-heading"
              className="font-display text-[clamp(2.4rem,4.4vw,3.8rem)] font-light leading-[1.03] tracking-[-0.015em]"
            >
              Ordered for the middle of the table.
            </h2>
          </SideReveal>
        </div>

        <SideReveal
          direction="right"
          distance={34}
          className="flex flex-col items-start gap-3 md:items-end"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/55">
            SIX HOUSE FAVOURITES · NO PDFS
          </p>
          <BracketLink href="/menu" tone="dark">
            See Full Menu
          </BracketLink>
        </SideReveal>
      </div>

      {/* Editorial 3-column square-cornered photo blocks — subtle 3D tilt, ZERO prices */}
      <div className="grid grid-cols-1 gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {SIGNATURE_PLATES.map((plate, idx) => (
          <SideReveal
            key={plate.id}
            direction={idx % 2 === 0 ? "left" : "right"}
            distance={36}
            delay={(idx % 3) * 80}
          >
            <article className="group flex flex-col">
              <PlateTiltCard
                href={`/menu/${plate.menuCategory}`}
                src={plate.image}
                alt={plate.imageAlt}
                name={plate.name}
                onClick={() =>
                  trackEvent("featured_item_click", {
                    item: plate.slug,
                    category: plate.menuCategory,
                  })
                }
              />

              <div className="flex items-start justify-between gap-4 border-t border-[#14202E]/15 pt-4">
                <div className="max-w-[300px] space-y-1.5">
                  <h3 className="font-display text-[26px] font-light leading-[1.1] tracking-[-0.01em] text-[#14202E]">
                    {plate.name}
                  </h3>
                  <p className="text-[13px] leading-[1.55] text-[#14202E]/70">{plate.note}</p>
                </div>
                <span className="shrink-0 pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/45">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="pt-2">
                <Link
                  href={`/menu/${plate.menuCategory}`}
                  onClick={() =>
                    trackEvent("featured_item_click", {
                      item: plate.slug,
                      category: plate.menuCategory,
                    })
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/75 transition-colors hover:text-[#C9A24B]"
                >
                  <span>[ View in Menu ]</span>
                </Link>
              </div>
            </article>
          </SideReveal>
        ))}
      </div>
    </section>
  );
}
