import { SlideIn } from "./SlideIn";

const BRANDS = [
  "EcoCash",
  "OneMoney",
  "ZIPIT",
  "Paynow",
  "University of Zimbabwe",
  "NUST",
  "MSU",
  "CBZ Bank",
  "Steward Bank",
  "Africa University",
  "Old Mutual",
  "Econet",
];

export function TrustedBy() {
  // Duplicate list so the marquee loop is seamless
  const loop = [...BRANDS, ...BRANDS];

  return (
    <section className="px-6 py-16 border-y border-border/40 bg-background/40">
      <div className="max-w-7xl mx-auto">
        <SlideIn from="left" duration={900}>
          <p className="text-center text-[11px] font-mono uppercase tracking-[0.25em] text-muted-foreground mb-8">
            Trusted by leading Zimbabwean institutions & payment networks
          </p>
        </SlideIn>

        <div
          className="relative overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent, black 12%, black 88%, transparent)",
          }}
        >
          <div className="flex gap-12 animate-[marquee_38s_linear_infinite] w-max">
            {loop.map((b, i) => (
              <div
                key={`${b}-${i}`}
                className="shrink-0 px-6 py-3 rounded-2xl glass flex items-center justify-center min-w-[180px]"
              >
                <span className="font-display font-semibold text-base text-foreground/80 whitespace-nowrap">
                  {b}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translate3d(0,0,0); }
          100% { transform: translate3d(-50%,0,0); }
        }
      `}</style>
    </section>
  );
}
