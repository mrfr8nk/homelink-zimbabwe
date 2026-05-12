# Zim HomeLink 🏡

> Zimbabwe's premium rental ecosystem — verified listings, secure mobile-money payments, and direct chat between tenants and landlords.

[![Built on Lovable Cloud](https://img.shields.io/badge/Lovable_Cloud-Powered-7c3aed)](https://lovable.dev)
[![TanStack Start](https://img.shields.io/badge/TanStack-Start-ef4444)](https://tanstack.com/start)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## ✨ What it does

Zim HomeLink connects tenants, landlords, university hostels and property managers across Zimbabwe with:

- 🔍 **Verified listings** — every premium property is physically inspected and ID-verified
- 💸 **Mobile-money native** — pay with EcoCash, OneMoney, ZIPIT, Paynow or Visa
- 💬 **Realtime chat** between tenants and landlords with read receipts
- 🤖 **AI smart search** tuned to budget, suburb, and lifestyle
- 🗺️ **Interactive maps** powered by Leaflet + OpenStreetMap
- 📧 **Branded verification emails** delivered via Resend
- 🛡️ **Admin moderation panel** for property approval, content CMS, and user role management
- 🎓 **Student-focused** with hostel verification near UZ, NUST, MSU and other universities

---

## 🚀 Tech stack

| Layer        | Tech                                                            |
| ------------ | --------------------------------------------------------------- |
| Framework    | [TanStack Start v1](https://tanstack.com/start) (SSR React 19)  |
| Bundler      | Vite 7                                                          |
| Styling      | Tailwind CSS v4 + custom `oklch` design tokens                  |
| UI primitives| shadcn/ui + Radix                                               |
| Animations   | Custom `SlideIn` / `Reveal` components + `MotionFx` (ripples, magnets, scroll progress) |
| Maps         | `react-leaflet` + OpenStreetMap CARTO tiles                     |
| Backend      | Lovable Cloud (Supabase Postgres + Auth + Storage + RLS)        |
| Email        | Resend (via Lovable connector gateway)                          |
| Hosting      | Cloudflare Workers (Edge runtime)                               |

---

## 📁 Project structure

```
src/
├── assets/                 # Images & logo
├── components/
│   ├── property/           # PropertyCard, PropertyForm, PropertyMap
│   ├── site/               # Navbar, Footer, Reveal, SlideIn, TrustedBy, MotionFx
│   └── ui/                 # shadcn primitives
├── hooks/
│   └── useAuth.tsx         # Auth context + role state (tenant / landlord / admin)
├── integrations/supabase/  # Auto-generated client + types (do not edit)
├── lib/                    # property-utils, error helpers
├── routes/
│   ├── __root.tsx          # SSR shell + providers + MotionFx
│   ├── index.tsx           # Marketing homepage
│   ├── auth.tsx            # Sign in / Sign up (Resend verification)
│   ├── search.tsx          # Property search
│   ├── property.$id.tsx    # Property detail with map
│   ├── _authenticated/     # Protected: dashboard, profile, messages, admin
│   └── api/
│       ├── auth/signup.ts  # Server route: admin createUser + Resend verification
│       └── email/welcome.ts# Server route: branded welcome email
└── styles.css              # Design tokens
supabase/migrations/        # Schema, RLS, seed data
```

---

## 🧬 Database schema (high-level)

| Table          | Purpose                                                              |
| -------------- | -------------------------------------------------------------------- |
| `profiles`     | User profile data (name, phone, city, bio, avatar)                   |
| `user_roles`   | Role assignments — `tenant`, `landlord`, `agent`, `admin`            |
| `properties`   | Listings (price, location, amenities, status, images)                |
| `bookings`     | Tenant booking requests with status workflow                         |
| `conversations`| Chat threads between tenants and landlords                           |
| `messages`     | Realtime messages (RLS-protected)                                    |
| `favorites`    | User-saved properties                                                |
| `reviews`      | Tenant reviews on completed bookings                                 |
| `site_content` | CMS — admin-editable JSON for hero, stats, payment methods           |

All tables use Postgres **Row-Level Security**. Roles are checked through a `SECURITY DEFINER` `has_role(user, role)` function to prevent recursion.

---

## 🔐 Authentication flow

1. User signs up via `/auth` and uploads optional profile photo to the `avatars` bucket
2. Form posts to `/api/auth/signup` (TanStack server route)
3. Server uses Supabase Admin API to create the user (`email_confirm: false`)
4. Server calls `auth.admin.generateLink` to mint a verification URL
5. Server sends a **branded HTML email via Resend** (Lovable connector gateway)
6. User clicks the link → redirects to `/dashboard`
7. A Postgres trigger auto-creates the matching `profiles` row and assigns the chosen role in `user_roles`

---

## 🛠️ Local development

```bash
# Install dependencies
bun install

# Start dev server (Vite + TanStack Start)
bun dev
```

The dev server runs at <http://localhost:8080>.
Lovable Cloud (Supabase) credentials are auto-injected via `.env`.

### Required environment variables

These are managed automatically by Lovable Cloud:

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` — client SDK
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — server functions only
- `LOVABLE_API_KEY` — Lovable AI Gateway
- `RESEND_API_KEY` — provided by the Resend connector

---

## 🎨 Design system

The cinematic dark theme is defined in `src/styles.css` using `oklch()` color tokens:

- **Primary** — electric indigo (`oklch(0.68 0.22 280)`)
- **Accent**  — bright cyan (`oklch(0.85 0.18 195)`)
- **Surface** — midnight purple-black with glassmorphism (`.glass`, `.glass-strong`)
- **Type**    — Sora display + Inter body + JetBrains Mono

All components consume semantic tokens — never hard-coded colours.

### Animations

- `<SlideIn from="left|right">` — heavy directional reveal with blur (used across hero, listings, cities)
- `<Reveal variant="up|zoom|blur">` — IntersectionObserver-based fade
- `<MotionFx />` — site-wide click ripples, magnetic hover, scroll progress bar
- Marquee `TrustedBy` carousel — looping institutional logos

---

## 🛡️ Admin panel

Admins can:

- Approve / reject / delete properties
- Live-edit homepage content (hero, stats, payment methods) via the `site_content` JSONB CMS
- Grant or revoke user roles (tenant / landlord / agent / admin)

The first admin is bootstrapped via SQL — promote additional admins from the panel.

---

## 📜 Scripts

```bash
bun dev          # Start dev server
bun run build    # Production build
bun run lint     # ESLint
```

---

## 🤝 Contributing

This project is built with [Lovable](https://lovable.dev). Edit live in the Lovable editor or push commits via the connected GitHub repo.

---

## 📄 License

MIT © Zim HomeLink Rentals
