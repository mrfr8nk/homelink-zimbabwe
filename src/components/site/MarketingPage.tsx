import { Link } from "@tanstack/react-router";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function MarketingPage({
  eyebrow,
  title,
  intro,
  children,
  ctaTo = "/search",
  ctaLabel = "Browse rentals",
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children?: ReactNode;
  ctaTo?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navbar />
      <section className="relative pt-32 sm:pt-40 pb-16 px-6">
        <div className="aurora opacity-60" />
        <div className="relative max-w-4xl mx-auto space-y-6">
          <span className="chip">{eyebrow}</span>
          <h1 className="font-display font-bold tracking-tight text-4xl sm:text-5xl lg:text-6xl leading-[1.05]">
            {title}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">{intro}</p>
        </div>
      </section>
      <section className="px-6 pb-16">
        <div className="max-w-4xl mx-auto space-y-6 text-muted-foreground leading-relaxed">
          {children}
        </div>
      </section>
      <section className="px-6 pb-24">
        <div className="max-w-4xl mx-auto glass-strong rounded-3xl p-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl font-bold">Ready when you are.</h3>
            <p className="text-sm text-muted-foreground mt-1">Verified rentals, mobile-money payments, zero scams.</p>
          </div>
          <Link to={ctaTo as any} className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold glow">
            {ctaLabel} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="glass rounded-3xl p-7">
      <h2 className="font-display text-xl font-semibold text-foreground mb-3">{title}</h2>
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}
