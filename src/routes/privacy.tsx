import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => ({ meta: [
    { title: "Privacy Policy — Zim HomeLink" },
    { name: "description", content: "How we handle your data." },
  ] }),
});

function PrivacyPage() {
  return (
    <MarketingPage
      eyebrow="Legal"
      title="Privacy Policy."
      intro="We collect only what's needed to run a safe rental marketplace — and we never sell your personal data."
    >
      <Section title="What we collect">Account info (name, email, phone), verification documents for landlords, and listing interactions.</Section>
      <Section title="How we use it">To verify identities, prevent fraud, deliver messages between tenants and landlords, and process mobile-money payments.</Section>
      <Section title="Your rights">Request export or deletion of your data anytime by emailing <span className="text-foreground">privacy@zimhomelink.co.zw</span>.</Section>
    </MarketingPage>
  );
}
