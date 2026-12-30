import { SITE } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

export function GoodToKnowSection() {
  const facts = [
    {
      code: "01",
      label: "Hours",
      value: `Open daily, ${SITE.hours.display}`,
    },
    {
      code: "02",
      label: "Seating",
      value: "Rooftop + indoor blue booths",
    },
    {
      code: "03",
      label: "WiFi",
      value: "Guest WiFi available",
    },
    {
      code: "04",
      label: "Parking",
      value: "Nearby lane & street parking in Majnu Ka Tilla",
    },
    {
      code: "05",
      label: "Breakfast",
      value: "All-day breakfast served from opening",
    },
    {
      code: "06",
      label: "Table Fit",
      value: "Kid & vegetarian friendly",
    },
    {
      code: "07",
      label: "Typical Table",
      value: SITE.costAnchor,
    },
    {
      code: "08",
      label: "Address",
      value: `${SITE.address.line1}, ${SITE.address.line2}`,
    },
  ];

  return (
    <section
      id="good-to-know"
      aria-labelledby="good-to-know-heading"
      className="w-full border-t border-[#14202E]/15 bg-[#F4EBD9] px-4 py-20 text-[#14202E] md:px-5 md:py-28"
    >
      <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A24B]">
            {"// GOOD TO KNOW"}
          </p>
          <h2
            id="good-to-know-heading"
            className="mt-3 font-display text-[clamp(2.2rem,3.6vw,3.1rem)] font-light leading-[1.05] tracking-[-0.015em]"
          >
            The practical details.
          </h2>
        </div>
        <p className="max-w-[300px] font-mono text-[10px] uppercase leading-[1.7] tracking-[0.18em] text-[#14202E]/60">
          {SITE.hours.footnote}
        </p>
      </div>

      <Reveal>
        <div className="grid grid-cols-1 border-l border-t border-[#14202E]/15 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div
              key={fact.code}
              className="flex min-h-[148px] flex-col justify-between rounded-none border-b border-r border-[#14202E]/15 p-5 md:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/55">
                  {fact.label}
                </span>
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#C9A24B]">
                  {fact.code}
                </span>
              </div>
              <p className="mt-6 max-w-[240px] text-[14px] leading-[1.55] text-[#14202E]">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
