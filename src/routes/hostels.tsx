import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage, Section } from "@/components/site/MarketingPage";

export const Route = createFileRoute("/hostels")({
  component: HostelsPage,
  head: () => ({ meta: [
    { title: "Student hostels — Zim HomeLink" },
    { name: "description", content: "Verified student hostels near UZ, NUST, MSU, HIT and CUT." },
  ] }),
});

function HostelsPage() {
  return (
    <MarketingPage
      eyebrow="For students"
      title="Verified hostels near every Zim campus."
      intro="Single rooms, shared apartments and full hostels — inspected by us, approved by your university."
      ctaLabel="Find a hostel"
      ctaTo="/search"
    >
      <Section title="Campuses we cover">UZ Mt Pleasant · NUST Bulawayo · MSU Gweru · HIT Belvedere · CUT Chinhoyi.</Section>
      <Section title="Why students choose us">Verified landlords, deposit protection, EcoCash receipts and roommate matching powered by AI.</Section>
    </MarketingPage>
  );
}
