import { SITE } from "@/content/site";
import { BracketLink } from "@/components/ui/BracketLink";
import { HairlineBridge } from "@/components/ui/HairlineBridge";
import { ReserveBracketLink } from "@/components/integrations/ReserveProvider";

export default function NotFound() {
  return (
    <div className="flex min-h-[100svh] w-full flex-col justify-between bg-[#0B1D33] px-4 py-10 text-[#F4EBD9] md:px-5 md:py-12">
      <div className="flex items-center justify-between pt-16">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
          {"// 404 — OFF THE MAP"}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F4EBD9]/50">
          {SITE.shortName.toUpperCase()}
        </span>
      </div>

      <div className="my-auto flex flex-col items-start py-16 md:flex-row md:items-end md:justify-between md:gap-12">
        <div className="max-w-[520px] space-y-5">
          <h1 className="font-display text-[clamp(3.2rem,7vw,6rem)] font-light leading-[0.96] tracking-[-0.02em]">
            Wrong lane.
          </h1>
          <p className="max-w-[380px] text-[15px] leading-[1.65] text-[#F4EBD9]/75">
            This page isn&apos;t on the rooftop. Head back to the main view, browse the menu, or
            send us a table request.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-3">
            <BracketLink href="/menu">See the Menu</BracketLink>
            <ReserveBracketLink
              source="not_found"
              className="text-[#C9A24B] hover:text-[#F4EBD9]"
            >
              Reserve a Table
            </ReserveBracketLink>
            <BracketLink href="/">Back Home</BracketLink>
          </div>
        </div>

        <div className="mt-12 w-full max-w-[360px] md:mt-0">
          <HairlineBridge strokeColor="#F4EBD9" accentColor="#C9A24B" interactive />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#F4EBD9]/15 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4EBD9]/50">
        <span>{SITE.address.cityPostal}</span>
        <span>{SITE.hours.display}</span>
      </div>
    </div>
  );
}
