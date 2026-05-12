import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({ meta: [
    { title: "Terms of Service — Zim HomeLink" },
    { name: "description", content: "Terms governing use of Zim HomeLink." },
  ] }),
});

function TermsPage() {
  return (
    <MarketingPage
      eyebrow="Legal"
      title="Terms of Service."
      intro="By using Zim HomeLink you agree to the following terms. These terms are governed by the laws of Zimbabwe."
    >
      <Section title="1. Account">You must be 18+ and provide accurate information. You are responsible for activity on your account.</Section>
      <Section title="2. Listings">Landlords must own or be authorised to let any property they list. False listings will be removed and reported.</Section>
      <Section title="3. Payments">Payments processed via EcoCash, OneMoney, ZIPIT and Paynow are subject to those providers' terms. Service fees are disclosed at checkout.</Section>
      <Section title="4. Liability">Zim HomeLink is a marketplace. We facilitate connections but do not own listed properties.</Section>
    </MarketingPage>
  );
}
