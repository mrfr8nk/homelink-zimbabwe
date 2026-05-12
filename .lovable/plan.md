# Zim HomeLink Rentals — Production Build Plan

Scope: turn the landing page into a functional multi-role SaaS with real database, auth, and the core rental workflow. Built in one pass as a cohesive vertical slice.

## 1. Database (Lovable Cloud migration)

Tables (all with RLS):
- `profiles` — id (uuid → auth.users), full_name, phone, avatar_url, city, bio, created_at
- `user_roles` — id, user_id, role (`tenant` | `landlord` | `agent` | `admin`) — separate table, `has_role()` security definer fn
- `properties` — id, owner_id, title, description, type (`apartment`|`house`|`hostel`|`room`|`bedsitter`|`cottage`), city, suburb, address, latitude, longitude, price_usd, price_zwl, currency, bedrooms, bathrooms, area_sqm, furnished, status (`draft`|`active`|`rented`|`archived`), amenities (text[]), images (text[]), available_from, created_at, updated_at, views_count
- `favorites` — user_id, property_id, created_at (composite PK)
- `bookings` — id, property_id, tenant_id, landlord_id, status (`pending`|`approved`|`rejected`|`cancelled`|`completed`), move_in_date, months, message, created_at
- `conversations` — id, property_id, tenant_id, landlord_id, last_message_at, created_at (unique on tenant+landlord+property)
- `messages` — id, conversation_id, sender_id, body, read_at, created_at
- `reviews` — id, property_id, tenant_id, rating (1-5), comment, created_at

Storage bucket: `property-images` (public read).

RLS highlights:
- profiles: read all, update own
- user_roles: read own, no client write (admin-only via fn)
- properties: read public when status=active; insert/update/delete by owner
- favorites: own only
- bookings: tenant can insert + read own; landlord reads where landlord_id=auth.uid(); both update status appropriately
- conversations/messages: only participants
- reviews: read public, insert by tenants who have an approved booking

Trigger: auto-create profile on signup; assign default `tenant` role.

## 2. Auth

- Email/password + Google sign-in (Lovable managed)
- `/auth` page with sign-in / sign-up tabs, role selection on signup (tenant/landlord)
- `_authenticated` layout route guard
- `useAuth` hook (session listener pattern)
- Navbar shows avatar dropdown when logged in

## 3. Routes

Public:
- `/` (existing landing)
- `/search` — filter by city, type, price, bedrooms, amenities; grid + map-style cards
- `/property/$id` — gallery, details, amenities, landlord card, booking request, message button, reviews
- `/auth` — sign in / sign up

Authenticated (`_authenticated/`):
- `/dashboard` — role-aware redirect
- `/dashboard/tenant` — favorites, my bookings, messages
- `/dashboard/landlord` — properties list, add/edit, bookings inbox, revenue stats
- `/dashboard/properties/new` and `/dashboard/properties/$id/edit`
- `/messages` — conversation list + thread (realtime via supabase channel)
- `/profile` — edit profile + avatar

## 4. Components

- `PropertyCard`, `PropertyGrid`, `PropertyForm` (with image upload to storage)
- `SearchFilters` (sidebar + mobile sheet)
- `BookingDialog`, `BookingStatusBadge`
- `ChatThread`, `ConversationList`
- `RoleGuard`
- `EmptyState`, `Loading` skeletons

## 5. Real-time

- Messages table added to `supabase_realtime` publication
- Chat thread subscribes to new messages

## 6. Seed data

Insert 8–10 demo properties across Harare, Bulawayo, Vic Falls, Mutare with the existing generated images so search/landing feel populated.

## Out of scope (next iteration)

- Payments / EcoCash integration (needs API access decision)
- AI recommendation engine (will wire to Lovable AI Gateway later)
- Admin moderation panel
- Email notifications
- Map view with real geocoding (will use city coords for now)

## Technical notes

- All DB calls direct from client via `supabase` browser client (RLS enforces security) — keeps it simple, no server functions needed for v1
- Image uploads via `supabase.storage.from('property-images').upload()`
- TanStack Query for caching, mutations invalidate keys
- Forms with react-hook-form + zod
- All UI uses existing design tokens / glass aesthetic
