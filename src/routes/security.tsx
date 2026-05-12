import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/security")({
  component: SecurityPage,
  head: () => ({ meta: [
    { title: "Security — Zim HomeLink" },
    { name: "description", content: "How we keep your account, data and payments safe." },
  ] }),
});

function SecurityPage() {
  return (
    <MarketingPage
      eyebrow="Security"
      title="Built for trust, end-to-end."
      intro="From verified listings to encrypted payments, security is baked into every part of Zim HomeLink."
    >
      <Section title="Account security">Email verification, strong password rules, optional 2FA via SMS.</Section>
      <Section title="Payments">Mobile-money transactions are processed by licensed Zim providers — we never store your PIN.</Section>
      <Section title="Report a vulnerability">Email <span className="text-foreground">security@zimhomelink.co.zw</span>. We respond within 24 hours.</Section>
    </MarketingPage>
  );
}
