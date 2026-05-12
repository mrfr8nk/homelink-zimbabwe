import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/partners")({
  component: PartnersPage,
  head: () => ({ meta: [
    { title: "Partners — Zim HomeLink" },
    { name: "description", content: "Universities, hostels, agencies and payment partners." },
  ] }),
});

function PartnersPage() {
  return (
    <MarketingPage
      eyebrow="Partners"
      title="Built with Zimbabwe's best."
      intro="We work with universities, hostels, payment providers and property managers to make verified renting the default."
    >
      <Section title="Universities">UZ, NUST, MSU, HIT and CUT — listing approved hostels and verifying student tenants.</Section>
      <Section title="Payments">EcoCash, OneMoney, ZIPIT, Paynow and major Zim banks for cards and EFT.</Section>
      <Section title="Become a partner">Email <span className="text-foreground">partners@zimhomelink.co.zw</span> with your scope and we'll route you to the right team.</Section>
    </MarketingPage>
  );
}
