import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.png";

const COLUMNS: { title: string; items: { label: string; to: string }[] }[] = [
  {
    title: "Platform",
    items: [
      { label: "Browse rentals", to: "/search" },
      { label: "Student hostels", to: "/hostels" },
      { label: "Verified badges", to: "/verified" },
      { label: "Mobile app", to: "/mobile-app" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About", to: "/about" },
      { label: "Careers", to: "/careers" },
      { label: "Press", to: "/press" },
      { label: "Partners", to: "/partners" },
    ],
  },
  {
    title: "Legal",
    items: [
      { label: "Terms", to: "/terms" },
      { label: "Privacy", to: "/privacy" },
      { label: "Security", to: "/security" },
      { label: "Contact", to: "/contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative border-t border-border/60 mt-32">
      <div className="max-w-7xl mx-auto px-6 py-16 grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <img src={logo} alt="Zim HomeLink" className="h-20 md:h-24 w-auto object-contain drop-shadow-[0_0_20px_rgba(0,160,255,0.4)]" />
          <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
            Zimbabwe's verified rental ecosystem. Built for tenants, landlords, hostels and universities — secured by mobile money.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground mb-5">{col.title}</h4>
            <ul className="space-y-3 text-sm">
              {col.items.map((i) => (
                <li key={i.label}>
                  <Link to={i.to as any} className="hover:text-foreground text-muted-foreground transition">
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-muted-foreground">
          <span>© 2026 Zim HomeLink Rentals. Harare, Zimbabwe.</span>
          <span className="font-mono uppercase tracking-widest">Built for Zimbabwe 🇿🇼</span>
        </div>
      </div>
    </footer>
  );
}
