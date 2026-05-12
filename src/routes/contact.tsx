import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => ({ meta: [
    { title: "Contact — Zim HomeLink" },
    { name: "description", content: "Get in touch with the Zim HomeLink team." },
  ] }),
});

function ContactPage() {
  return (
    <MarketingPage
      eyebrow="Contact"
      title="Talk to a real human in Harare."
      intro="Support, partnerships, press and everything else — we usually reply within a few hours, Mon–Sat."
    >
      <Section title="Email">hello@zimhomelink.co.zw · support@zimhomelink.co.zw</Section>
      <Section title="Phone / WhatsApp">+263 77 000 0000 (Harare HQ)</Section>
      <Section title="Office">2nd Floor, Sam Levy's Village, Borrowdale, Harare.</Section>
    </MarketingPage>
  );
}
