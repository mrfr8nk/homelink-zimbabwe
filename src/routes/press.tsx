import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/press")({
  component: PressPage,
  head: () => ({ meta: [
    { title: "Press — Zim HomeLink" },
    { name: "description", content: "News, brand assets and media inquiries." },
  ] }),
});

function PressPage() {
  return (
    <MarketingPage
      eyebrow="Press"
      title="Newsroom & media kit."
      intro="Coverage, brand assets and quotable stats about Zimbabwe's verified rental marketplace."
      ctaLabel="Contact press"
      ctaTo="/contact"
    >
      <Section title="In the news">
        Featured in Techzim, NewsDay Business and 263Chat as a leading PropTech platform tackling rental scams in Zimbabwe.
      </Section>
      <Section title="Brand assets">
        Logo, wordmark and product screenshots available on request — email <span className="text-foreground">press@zimhomelink.co.zw</span>.
      </Section>
    </MarketingPage>
  );
}
