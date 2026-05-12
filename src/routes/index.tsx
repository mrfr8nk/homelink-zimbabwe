import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Reveal } from "@/components/site/Reveal";
import { SlideIn } from "@/components/site/SlideIn";
import { TrustedBy } from "@/components/site/TrustedBy";
import {
  Search, MapPin, ShieldCheck, Sparkles, Star, Sun, Droplets, Wifi,
  ArrowRight, Camera, MessagesSquare, CreditCard, ChevronDown, Building2,
  BadgeCheck, Bot, Phone,
} from "lucide-react";
import heroProperty from "@/assets/hero-property.jpg";
import propA from "@/assets/prop-1.jpg";
import propB from "@/assets/prop-2.jpg";
import propC from "@/assets/prop-3.jpg";
import cityHarare from "@/assets/city-harare.jpg";
import cityBulawayo from "@/assets/city-bulawayo.jpg";
import cityVic from "@/assets/city-vicfalls.jpg";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Zim HomeLink — Verified rentals across Zimbabwe" },
      { name: "description", content: "Find verified apartments, hostels and homes in Harare, Bulawayo, Mutare and beyond. Secure EcoCash, OneMoney, ZIPIT and Paynow payments." },
    ],
  }),
});

const PAYMENTS = ["EcoCash", "OneMoney", "ZIPIT", "Paynow", "Visa"];

const LISTINGS = [
  {
    img: propA, title: "Mount Pleasant Garden Flat", city: "Harare",
    price: "$750", unit: "/mo", beds: "2 bed · 2 bath", rating: 4.9,
    chips: ["Solar", "Borehole", "Furnished"], badge: "Verified",
  },
  {
    img: propB, title: "Bulawayo Loft Studio", city: "Bulawayo CBD",
    price: "$450", unit: "/mo", beds: "1 bed · WiFi", rating: 5.0,
    chips: ["WiFi", "Generator", "CCTV"], badge: "Trending",
  },
  {
    img: propC, title: "NUST Scholar Hostel", city: "Near NUST, Bulawayo",
    price: "$120", unit: "/pp", beds: "Single · Shared kitchen", rating: 4.7,
    chips: ["Student", "Security", "Study area"], badge: "Student",
  },
];

const CITIES = [
  { name: "Harare", img: cityHarare, count: "4,203" },
  { name: "Bulawayo", img: cityBulawayo, count: "1,892" },
  { name: "Victoria Falls", img: cityVic, count: "452" },
];

const FEATURES = [
  { icon: ShieldCheck, title: "Verified listings", desc: "Every premium listing is physically inspected and ID-verified to eliminate scams." },
  { icon: Bot, title: "AI smart search", desc: "Recommendations tuned to your budget, suburb and lifestyle — including roommate matching." },
  { icon: CreditCard, title: "Mobile-money native", desc: "Pay rent and deposits via EcoCash, OneMoney, ZIPIT or Paynow with auto receipts." },
  { icon: MessagesSquare, title: "Realtime chat", desc: "Talk to landlords directly with read receipts, voice notes and image sharing." },
];

const STATS = [
  { v: "12k+", l: "Active listings" },
  { v: "0%", l: "Verified scam rate" },
  { v: "5", l: "Cities live" },
  { v: "$2.4M", l: "Processed via EcoCash" },
];

const TESTIMONIALS = [
  { name: "Tariro M.", role: "Tenant · UZ Student", text: "Found a verified hostel near campus in 20 minutes. Paid deposit on EcoCash. No drama." },
  { name: "Tinashe N.", role: "Landlord · Avondale", text: "I list two units. Tenant verification + auto receipts saved me from chasing rent." },
  { name: "Chipo D.", role: "Property Manager", text: "Dashboard is the cleanest in the market. Feels like Stripe but for Zim rentals." },
];

const FAQ = [
  { q: "How are listings verified?", a: "Our team physically inspects properties, verifies title deeds and landlord IDs. Verified listings get a green badge." },
  { q: "Which mobile money platforms are supported?", a: "EcoCash, OneMoney, ZIPIT and Paynow. Bank transfer and card payments are also supported." },
  { q: "Is it free for tenants?", a: "Yes — searching, saving and chatting with landlords is free. We only charge a small service fee on completed bookings." },
  { q: "Can universities partner with us?", a: "Yes. We work with UZ, NUST, MSU and others to list approved hostels and verify student tenants." },
];

function Index() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navbar />

      {/* HERO */}
      <section className="relative pt-32 sm:pt-40 pb-24 px-6">
        <div className="aurora opacity-70" />
        <div className="relative max-w-7xl mx-auto grid lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
          <div className="space-y-7 animate-[fade-in_0.7s_ease-out_both]">
            <span className="chip">
              <span className="size-1.5 rounded-full bg-accent animate-pulse" />
              New · AI roommate matching is live
            </span>
            <h1 className="font-display font-bold tracking-tight text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              {"Rentals in Zimbabwe,".split(" ").map((w, i) => (
                <span
                  key={i}
                  className="inline-block opacity-0 animate-[hero-word_0.9s_cubic-bezier(0.22,1,0.36,1)_forwards] mr-[0.25em]"
                  style={{ animationDelay: `${i * 140}ms` }}
                >
                  {w}
                </span>
              ))}{" "}
              <span
                className="inline-block text-gradient italic opacity-0 animate-[verified-slide_1.1s_cubic-bezier(0.22,1,0.36,1)_forwards]"
                style={{ animationDelay: "640ms" }}
              >
                verified.
              </span>
            </h1>
            <style>{`
              @keyframes hero-word {
                0% { opacity: 0; transform: translate3d(0, 28px, 0) skewY(4deg); filter: blur(6px); }
                100% { opacity: 1; transform: translate3d(0, 0, 0) skewY(0); filter: blur(0); }
              }
              @keyframes verified-slide {
                0% { opacity: 0; transform: translate3d(-60px, 0, 0); filter: blur(8px); letter-spacing: -0.04em; }
                60% { opacity: 1; filter: blur(0); }
                100% { opacity: 1; transform: translate3d(0, 0, 0); filter: blur(0); letter-spacing: normal; }
              }
            `}</style>
            <p className="text-lg text-muted-foreground max-w-xl">
              The premium ecosystem connecting tenants, landlords, hostels and universities — with secure mobile-money payments and AI-powered search.
            </p>

            {/* Smart search */}
            <div className="glass-strong rounded-3xl p-2 flex flex-col md:flex-row gap-2 shadow-elevated">
              <Field icon={MapPin} label="Where" value="Avondale, Harare" />
              <div className="hidden md:block w-px bg-border/60 my-3" />
              <Field icon={Building2} label="Type" value="Apartment" />
              <div className="hidden md:block w-px bg-border/60 my-3" />
              <Field icon={Sparkles} label="Vibe" value="Solar + Borehole" />
              <Link to="/search" className="md:w-auto w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition glow">
                <Search className="size-4" /> Search
              </Link>
            </div>

            {/* Trust strip */}
            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">Pay with</span>
              {PAYMENTS.map((p) => (
                <span key={p} className="text-xs sm:text-sm font-semibold text-muted-foreground/80">{p}</span>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative">
            <div className="absolute -inset-8 bg-primary/20 blur-3xl rounded-full opacity-60" />
            <div className="relative glass rounded-[2rem] p-3 animate-float">
              <img
                src={heroProperty} alt="Verified luxury apartment in Harare"
                width={1280} height={1600}
                className="w-full aspect-[4/5] object-cover rounded-3xl"
              />
            </div>
            {/* Floating verified card */}
            <div className="absolute -bottom-6 -left-4 sm:-left-10 glass-strong rounded-2xl p-4 w-60 shadow-elevated shimmer">
              <div className="flex items-center justify-between mb-3">
                <span className="chip"><BadgeCheck className="size-3" /> Verified</span>
                <span className="text-xs font-mono">$1,200/mo</span>
              </div>
              <p className="text-sm font-semibold">The Apex Residences</p>
              <p className="text-xs text-muted-foreground">Avondale, Harare</p>
              <div className="mt-3 h-1 w-full bg-border/60 rounded-full overflow-hidden">
                <div className="h-full w-[88%] bg-gradient-to-r from-primary to-accent" />
              </div>
            </div>
            {/* Floating chat ping */}
            <div className="absolute -top-4 -right-2 glass-strong rounded-2xl p-3 flex items-center gap-2 shadow-elevated">
              <div className="size-8 rounded-full bg-accent/20 grid place-items-center">
                <MessagesSquare className="size-4 text-accent" />
              </div>
              <div>
                <p className="text-xs font-semibold leading-none">Tinashe is online</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Replies in ~2 min</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="px-6 -mt-6">
        <div className="max-w-7xl mx-auto glass rounded-3xl px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <Reveal key={s.l} variant="up" delay={i * 80}>
              <div className="font-display text-3xl md:text-4xl font-bold text-gradient">{s.v}</div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mt-1">{s.l}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TRUSTED BY */}
      <TrustedBy />

      {/* FEATURED LISTINGS */}
      <section id="listings" className="px-6 py-28">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            eyebrow="Featured"
            title="Hand-picked verified homes"
            sub="Premium properties across Harare, Bulawayo, Mutare & Vic Falls — with the essentials covered."
            cta="View all listings"
            ctaTo="/search"
          />
          <div className="grid md:grid-cols-3 gap-6">
            {LISTINGS.map((l, i) => (
              <SlideIn key={l.title} from={i % 2 === 0 ? "left" : "right"} delay={i * 140} duration={1100}>
                <Link to="/search" className="block">
                  <ListingCard {...l} />
                </Link>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      {/* CITIES */}
      <section id="cities" className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <SectionHeader eyebrow="Trending" title="Explore Zim cities" sub="Live availability across the country." />
          <div className="grid md:grid-cols-3 gap-5">
            {CITIES.map((c, i) => (
              <SlideIn key={c.name} from="left" delay={i * 160} duration={1200}>
                <Link to="/search" className="group relative aspect-[4/5] rounded-3xl overflow-hidden glass block">
                  <img src={c.img} alt={c.name} loading="lazy" width={1024} height={1024} className="absolute inset-0 size-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-[1200ms]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <p className="text-[11px] font-mono uppercase tracking-widest text-accent">{c.count} listings</p>
                    <h3 className="font-display text-3xl font-bold mt-1">{c.name}</h3>
                  </div>
                  <div className="absolute top-4 right-4 size-10 rounded-full glass grid place-items-center group-hover:bg-primary group-hover:text-primary-foreground transition">
                    <ArrowRight className="size-4" />
                  </div>
                </Link>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <SectionHeader eyebrow="Why HomeLink" title="A rental experience that actually respects you." sub="No scams. No vague listings. No chasing receipts." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f, i) => (
              <SlideIn key={f.title} from={i % 2 === 0 ? "left" : "right"} delay={i * 110} duration={1000}>
                <div className="glass rounded-3xl p-6 hover:bg-card/60 hover:-translate-y-1 transition-all duration-500 group h-full">
                  <div className="size-11 rounded-2xl bg-primary/15 border border-primary/20 grid place-items-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition">
                    <f.icon className="size-5 text-primary" />
                  </div>
                  <h4 className="font-display font-semibold text-lg">{f.title}</h4>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.desc}</p>
                </div>
              </SlideIn>
            ))}
          </div>
        </div>
      </section>

      {/* LANDLORD DASHBOARD PREVIEW */}
      <section id="landlords" className="px-6 py-28">
        <div className="max-w-7xl mx-auto glass-strong rounded-[2.5rem] p-8 md:p-14 grid lg:grid-cols-2 gap-12 items-center relative overflow-hidden">
          <div className="absolute -top-20 -right-20 size-96 bg-primary/20 blur-3xl rounded-full" />
          <div className="relative space-y-6">
            <span className="chip">For landlords & managers</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight">
              The command center for <span className="text-gradient">modern Zim landlords.</span>
            </h2>
            <p className="text-muted-foreground max-w-md">
              Manage payments, verify tenant IDs, track yield and respond to enquiries — all from one premium dashboard.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/auth" search={{ mode: "signup", redirect: "/dashboard/landlord" }} className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold glow">List your first property</Link>
              <Link to="/search" className="px-6 py-3 rounded-full glass font-semibold">Browse listings</Link>
            </div>
          </div>
          <div className="relative">
            <div className="glass rounded-3xl p-6 rotate-1 shadow-elevated">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-muted-foreground">Revenue this month</p>
                  <p className="font-display text-2xl font-bold">$8,450 <span className="text-xs text-accent">+24%</span></p>
                </div>
                <div className="flex gap-1">
                  <span className="size-2 rounded-full bg-primary" />
                  <span className="size-2 rounded-full bg-border" />
                  <span className="size-2 rounded-full bg-border" />
                </div>
              </div>
              <div className="flex items-end gap-2 h-32 mb-6">
                {[40, 65, 50, 80, 60, 95, 75].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-lg bg-gradient-to-t from-primary/20 to-primary" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="space-y-3">
                {[
                  { name: "Avondale Apt #4", amt: "$850", method: "EcoCash" },
                  { name: "Highlands Vista", amt: "$1,850", method: "Paynow" },
                ].map((p) => (
                  <div key={p.name} className="flex items-center justify-between p-3 rounded-2xl bg-background/40 border border-border/60">
                    <div className="flex items-center gap-3">
                      <div className="size-8 rounded-lg bg-accent/20 grid place-items-center">
                        <CreditCard className="size-4 text-accent" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{p.name}</p>
                        <p className="text-[10px] text-muted-foreground">via {p.method}</p>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-bold">{p.amt}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <SectionHeader eyebrow="How it works" title="From search to keys in days, not months." />
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { n: "01", icon: Search, t: "Search verified", d: "Filter by suburb, budget, solar, borehole or proximity to your campus." },
              { n: "02", icon: Camera, t: "Tour & chat", d: "Request a viewing or 360° tour. Chat directly with the landlord." },
              { n: "03", icon: ShieldCheck, t: "Pay & move in", d: "Secure your deposit on EcoCash. Receipt and lease signed digitally." },
            ].map((s) => (
              <div key={s.n} className="glass rounded-3xl p-7 relative">
                <span className="absolute top-7 right-7 font-mono text-xs text-muted-foreground">{s.n}</span>
                <div className="size-12 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center mb-5 glow">
                  <s.icon className="size-5 text-primary-foreground" />
                </div>
                <h4 className="font-display font-semibold text-xl">{s.t}</h4>
                <p className="text-sm text-muted-foreground mt-2">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <SectionHeader eyebrow="Loved by Zimbabweans" title="Real stories. Real keys." />
          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass rounded-3xl p-7">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-4 fill-accent text-accent" />)}
                </div>
                <p className="text-sm leading-relaxed">"{t.text}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="size-10 rounded-full bg-gradient-to-br from-primary to-accent" />
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MOBILE APP */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto glass rounded-[2.5rem] p-10 md:p-14 grid lg:grid-cols-2 gap-10 items-center relative overflow-hidden">
          <div className="absolute -bottom-20 -left-20 size-96 bg-accent/20 blur-3xl rounded-full" />
          <div className="relative space-y-5">
            <span className="chip"><Phone className="size-3" /> Mobile</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight">
              Your home search, <span className="text-gradient">in your pocket.</span>
            </h2>
            <p className="text-muted-foreground max-w-md">Save favourites, get instant push alerts when verified listings drop in your suburb, and pay rent without leaving the app.</p>
            <div className="flex gap-3">
              <Link to="/mobile-app" className="px-5 py-3 rounded-2xl glass-strong font-semibold text-sm">App Store</Link>
              <Link to="/mobile-app" className="px-5 py-3 rounded-2xl glass-strong font-semibold text-sm">Google Play</Link>
            </div>
          </div>
          <div className="relative h-80 lg:h-96">
            <div className="absolute inset-0 grid place-items-center">
              <div className="w-56 h-[28rem] glass-strong rounded-[2.5rem] p-3 rotate-6 animate-float shadow-elevated">
                <div className="size-full rounded-[2rem] bg-gradient-to-br from-primary/30 to-accent/30 p-4 flex flex-col gap-3">
                  <div className="glass rounded-xl p-3 text-xs">🏡 New verified listing in Avondale</div>
                  <div className="glass rounded-xl p-3 text-xs">💸 Rent paid · $850 EcoCash</div>
                  <div className="glass rounded-xl p-3 text-xs">⭐ Saved 3 properties near UZ</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-6 py-20">
        <div className="max-w-3xl mx-auto">
          <SectionHeader eyebrow="FAQ" title="Questions, answered." />
          <div className="space-y-3">
            {FAQ.map((f, i) => (
              <details key={i} className="group glass rounded-2xl p-5 cursor-pointer">
                <summary className="flex items-center justify-between font-semibold list-none">
                  {f.q}
                  <ChevronDown className="size-4 transition group-open:rotate-180" />
                </summary>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="max-w-5xl mx-auto text-center glass-strong rounded-[2.5rem] p-14 relative overflow-hidden">
          <div className="aurora opacity-50" />
          <div className="relative">
            <h2 className="font-display text-4xl md:text-6xl font-bold leading-tight">Find your next home <br /><span className="text-gradient">on HomeLink.</span></h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">Join thousands of Zimbabweans renting safer, faster and smarter.</p>
            <div className="mt-8 flex flex-wrap gap-3 justify-center">
              <Link to="/search" className="px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold glow">Browse rentals</Link>
              <Link to="/auth" search={{ mode: "signup", redirect: "/dashboard" }} className="px-7 py-3.5 rounded-full glass font-semibold">List your property</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Field({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex-1 px-4 py-3 rounded-2xl hover:bg-background/30 transition cursor-pointer">
      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        <Icon className="size-3" /> {label}
      </div>
      <div className="text-sm font-semibold mt-1 truncate">{value}</div>
    </div>
  );
}

function SectionHeader({ eyebrow, title, sub, cta, ctaTo }: { eyebrow: string; title: string; sub?: string; cta?: string; ctaTo?: string }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
      <div className="max-w-2xl space-y-3">
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-accent">{eyebrow}</span>
        <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight">{title}</h2>
        {sub && <p className="text-muted-foreground">{sub}</p>}
      </div>
      {cta && (
        <Link to={(ctaTo ?? "/search") as any} className="text-sm font-semibold text-foreground hover:text-accent transition inline-flex items-center gap-2">
          {cta} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

function ListingCard({ img, title, city, price, unit, beds, rating, chips, badge }: any) {
  const amenIcon: Record<string, any> = { Solar: Sun, Borehole: Droplets, WiFi: Wifi };
  return (
    <div className="group">
      <div className="relative rounded-3xl overflow-hidden mb-4 glass">
        <img src={img} alt={title} loading="lazy" width={1024} height={800} className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="chip backdrop-blur-md"><BadgeCheck className="size-3" /> {badge}</span>
        </div>
        <div className="absolute top-4 right-4 size-10 rounded-full glass-strong grid place-items-center">
          <Star className="size-4 fill-accent text-accent" />
        </div>
        <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-background via-background/70 to-transparent">
          <div className="flex flex-wrap gap-1.5 mb-3">
            {chips.map((c: string) => {
              const Icon = amenIcon[c] ?? Sparkles;
              return (
                <span key={c} className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-md glass">
                  <Icon className="size-3" /> {c}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex items-start justify-between gap-3 px-1">
        <div>
          <h3 className="font-display font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="size-3" /> {city}</p>
          <p className="text-xs text-muted-foreground mt-1.5">{beds}</p>
        </div>
        <div className="text-right">
          <p className="font-display font-bold">{price}<span className="text-xs text-muted-foreground font-normal">{unit}</span></p>
          <p className="text-[10px] text-muted-foreground flex items-center justify-end gap-1 mt-1"><Star className="size-3 fill-accent text-accent" /> {rating}</p>
        </div>
      </div>
    </div>
  );
}
