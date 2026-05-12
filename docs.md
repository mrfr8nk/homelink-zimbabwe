# Zim HomeLink — Owner's Guide

A simple, plain-English guide to your website. No tech background needed. Read it once, keep it bookmarked.

---

## 1. What this site is

**Zim HomeLink** is a rentals marketplace for Zimbabwe. Three kinds of people use it:

- **Tenants** — looking for a place to rent.
- **Landlords / agents** — listing properties for rent.
- **You (the owner / admin)** — overseeing everything.

Your live site lives at:

- **Public site:** https://zimrentals.synapex.co.zw
- **Backup address:** https://zimrentals.lovable.app

Both open the same site.

---

## 2. The main pages (what each one does)

| Page | Address | What happens there |
|---|---|---|
| Home | `/` | The landing page people see first. Hero, featured listings, cities, footer links. |
| Search | `/search` | People filter properties by city, price, bedrooms, type. |
| Property details | `/property/<id>` | Full info on one listing — photos, price, landlord, "Book" and "Message" buttons. |
| Sign in / Sign up | `/auth` | Where users create an account or log in. |
| Dashboard | `/dashboard` | After login, users land here. It shows the right view depending on whether they're a tenant or landlord. |
| Messages | `/messages` | Live chat between a tenant and a landlord. |
| Profile | `/profile` | Edit name, phone, photo. |
| About / Contact / Careers / Press / Partners / Hostels / Verified / Mobile App / Terms / Privacy / Security | `/about`, `/contact`, etc. | Standard info pages reachable from the footer. |

---

## 3. How a tenant uses the site

1. Opens the home page.
2. Searches a city or browses listings.
3. Clicks a listing → sees photos, price, amenities.
4. Clicks **Sign up**, picks "Tenant", verifies email.
5. Saves favourites, sends a message to the landlord, or requests a booking.
6. Tracks bookings and chats from their dashboard.

## 4. How a landlord uses the site

1. Signs up and picks "Landlord".
2. Goes to **Dashboard → Add property**.
3. Fills in title, price, photos, amenities.
4. Publishes the listing — it appears in search.
5. Receives booking requests and messages, approves or rejects them.

---

## 5. How you (the owner) manage the site

Everything is managed inside **Lovable**, the platform the site is built on. You don't need to touch code.

### 5.1 Logging in to manage
- Go to https://lovable.dev and sign in with the email used to create the project.
- Open this project ("Zim HomeLink").

### 5.2 Where to do common things

| You want to… | Where to go in Lovable |
|---|---|
| See visitors and who signed up | **Cloud → Users** |
| View / edit data (properties, bookings, messages) | **Cloud → Database → Tables** |
| Download all the data | **Cloud → Database → Tables → Export** |
| See uploaded photos | **Cloud → Storage → property-images** |
| Change a setting like email confirmation | **Cloud → Auth** |
| Change the site's text or look | Just chat with Lovable: "Change the hero title to …" |
| Publish a new version after changes | **Publish** button (top-right) |
| Connect a custom domain | **Publish → Domains** |

### 5.3 Making content changes
You don't edit files. You **chat** with Lovable in plain English. Examples:

- "Change the home page headline to 'Find your next home in Zimbabwe.'"
- "Add a new city tile for Gweru."
- "The contact email should be hello@synapex.co.zw."
- "Make the footer say © 2026 Synapex."

After it's done, click **Publish** so the live site updates.

---

## 6. Accounts & security

- Users sign up with **email + password** (and Google if enabled).
- New users must **verify their email** before signing in. The verification link is sent automatically.
- Passwords are never visible to anyone — not even you. If a user forgets theirs, they reset it themselves from the sign-in page.
- **Roles** (tenant / landlord / admin) decide what each user can see and do. You can promote someone to admin from **Cloud → Database → user_roles**.

---

## 7. Emails the site sends

- **Welcome / verification email** when someone signs up.
- **Booking notifications** to landlords.

These come from the address configured in **Cloud → Email**. To change the sender name or template, ask Lovable in chat.

---

## 8. Common tasks — step by step

### Add a new admin
1. Have the person sign up normally.
2. In Lovable: **Cloud → Database → Tables → user_roles → Insert row**.
3. Paste their `user_id` (from the `profiles` table), set role to `admin`, save.

### Take down a bad listing
1. **Cloud → Database → properties**.
2. Find the row, change `status` to `archived`, save. It disappears from the public site immediately.

### Refund / cancel a booking
1. **Cloud → Database → bookings**.
2. Find the row, change `status` to `cancelled`, save.

### Change a price or photo on a listing
The landlord does this from their own dashboard. If they can't, you can edit the row directly in **Cloud → Database → properties**.

---

## 9. If something goes wrong

| Symptom | What to do |
|---|---|
| Site looks broken or blank | Open Lovable, check the latest message. Tell Lovable: "The site is broken, please fix." |
| A user can't log in | Ask them to use **Forgot password**. If still stuck, check **Cloud → Users** to confirm the account exists and is verified. |
| Emails not arriving | Ask the user to check spam. Then check **Cloud → Email → Logs**. |
| Site is slow / timing out | **Cloud → Overview → Advanced settings → bigger instance size**. Wait a couple of minutes. |
| You broke something while editing | In Lovable, every change has a **Revert** button. Roll back to the last good version. |

---

## 10. Costs (what to keep an eye on)

The site runs on **Lovable Cloud**. There's a free monthly allowance, then usage-based pricing for:

- Database storage
- File storage (photos)
- Emails sent
- AI features (if used later)

Check **Cloud → Overview → Usage** monthly so there are no surprises.

---

## 11. Who to contact

- **For changes to the site:** open Lovable and chat — it's the fastest way.
- **For domain / hosting questions:** contact whoever set up `synapex.co.zw`.
- **For platform issues:** Lovable support inside the Lovable app.

---

## 12. Glossary (in plain English)

- **Listing / property** — one rental shown on the site.
- **Tenant** — person looking to rent.
- **Landlord** — person renting out a property.
- **Booking** — a tenant's request to rent a property.
- **Dashboard** — the private control panel a logged-in user sees.
- **Cloud** — the section of Lovable where your data, users, and files live.
- **Publish** — pushing your latest changes to the live website.
- **Domain** — the web address (`zimrentals.synapex.co.zw`).

---

That's it. When in doubt: open Lovable, describe the problem in one sentence, and let it do the work.
