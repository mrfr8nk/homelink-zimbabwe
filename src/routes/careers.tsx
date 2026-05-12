import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/careers")({
  component: CareersPage,
  head: () => ({ meta: [
    { title: "Careers — Zim HomeLink" },
    { name: "description", content: "Join the team building Zimbabwe's rental future." },
  ] }),
});

function CareersPage() {
  return (
    <MarketingPage
      eyebrow="Careers"
      title="Build the future of Zim rentals."
      intro="We're a small, senior team working on hard problems — verification, payments, fraud prevention and AI-powered search."
      ctaLabel="Email us"
      ctaTo="/contact"
    >
      <Section title="Open roles">
        Senior Frontend Engineer · Backend Engineer · Field Verification Lead (Harare/Bulawayo) · Customer Success.
      </Section>
      <Section title="How we work">
        Remote-friendly across Zimbabwe with quarterly meetups in Harare. Honest comp, real ownership, no theatrics.
      </Section>
    </MarketingPage>
  );
}
