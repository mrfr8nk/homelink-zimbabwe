import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/verified")({
  component: VerifiedPage,
  head: () => ({ meta: [
    { title: "Verified badges — Zim HomeLink" },
    { name: "description", content: "What the green Verified badge actually means." },
  ] }),
});

function VerifiedPage() {
  return (
    <MarketingPage
      eyebrow="Verified"
      title="The green badge means we showed up."
      intro="Every Verified listing has been physically inspected by our team. Title deeds and landlord IDs are checked before the badge is awarded."
    >
      <Section title="The 4-step check">Property visit · Title/ownership document review · Landlord ID verification · Photo authenticity check.</Section>
      <Section title="Re-verification">Verified status expires every 12 months — landlords must re-submit to keep the badge.</Section>
    </MarketingPage>
  );
}
