import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/mobile-app")({
  component: MobileAppPage,
  head: () => ({ meta: [
    { title: "Mobile app — Zim HomeLink" },
    { name: "description", content: "Search, save and pay rent from your phone." },
  ] }),
});

function MobileAppPage() {
  return (
    <MarketingPage
      eyebrow="Mobile"
      title="Your home search, in your pocket."
      intro="The Zim HomeLink app is rolling out on Android and iOS in 2026. Get notified when verified listings drop in your suburb."
    >
      <Section title="What you'll get">Push alerts for new verified listings · One-tap EcoCash rent payments · Saved properties synced across devices.</Section>
      <Section title="Coming soon">Beta launches Q3 2026 — sign up for early access at <span className="text-foreground">app@zimhomelink.co.zw</span>.</Section>
    </MarketingPage>
  );
}
