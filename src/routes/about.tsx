import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({ meta: [
    { title: "About — Zim HomeLink" },
    { name: "description", content: "We're building Zimbabwe's verified rental ecosystem." },
  ] }),
});

function AboutPage() {
  return (
    <MarketingPage
      eyebrow="About us"
      title="A safer way to rent in Zimbabwe."
      intro="Zim HomeLink connects tenants, landlords, hostels and universities through a verified, mobile-money-first marketplace built right here in Harare."
    >
      <Section title="Our mission">
        Eliminate rental scams across Zimbabwe and give every tenant access to verified, fairly priced housing — paid for the way Zimbabweans already pay: EcoCash, OneMoney, ZIPIT and Paynow.
      </Section>
      <Section title="Where we operate">
        Live in Harare, Bulawayo, Mutare, Gweru and Victoria Falls — with student hostels near UZ, NUST, MSU and HIT.
      </Section>
      <Section title="Backed by trust">
        Every premium listing is physically inspected. Landlords are ID-verified. Payments are receipted automatically.
      </Section>
    </MarketingPage>
  );
}
