-- 1. Site content CMS table (admin-editable homepage)
CREATE TABLE IF NOT EXISTS public.site_content (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site content readable by all"
  ON public.site_content FOR SELECT USING (true);
CREATE POLICY "Admins manage site content insert"
  ON public.site_content FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage site content update"
  ON public.site_content FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage site content delete"
  ON public.site_content FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- 2. Allow admins to manage everything (properties, roles, bookings)
CREATE POLICY "Admins manage all properties select"
  ON public.properties FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage all properties update"
  ON public.properties FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage all properties delete"
  ON public.properties FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins read all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins assign roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins remove roles"
  ON public.user_roles FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Allow self-insert for landlord upgrade (already used by the "become landlord" button)
CREATE POLICY "Users can self-assign tenant or landlord"
  ON public.user_roles FOR INSERT
  WITH CHECK (auth.uid() = user_id AND role IN ('tenant'::app_role, 'landlord'::app_role));

-- 3. Promote the current signed-up user to admin
INSERT INTO public.user_roles (user_id, role)
VALUES ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'admin')
ON CONFLICT DO NOTHING;

-- 4. Default site content
INSERT INTO public.site_content (key, value) VALUES
  ('hero', '{"eyebrow":"Zimbabwe''s verified rental network","title":"Find your next home, the smart way.","subtitle":"Verified apartments, hostels and family homes across Harare, Bulawayo, Mutare and beyond — paid securely via EcoCash, OneMoney, ZIPIT or Paynow.","cta_primary":"Browse rentals","cta_secondary":"List a property"}'::jsonb),
  ('stats', '[{"v":"12k+","l":"Active listings"},{"v":"0%","l":"Verified scam rate"},{"v":"5","l":"Cities live"},{"v":"$2.4M","l":"Processed via EcoCash"}]'::jsonb),
  ('payments', '["EcoCash","OneMoney","ZIPIT","Paynow","Visa"]'::jsonb),
  ('contact', '{"phone":"+263 77 000 0000","email":"hello@zimhomelink.co.zw","address":"Sam Levy''s Village, Harare"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 5. Seed real demo properties (owned by the current user as fallback)
INSERT INTO public.properties (owner_id, title, description, type, city, suburb, address, latitude, longitude, price_usd, bedrooms, bathrooms, area_sqm, furnished, status, images, amenities, available_from)
VALUES
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Mount Pleasant Garden Flat', 'Bright, modern 2-bed flat in leafy Mount Pleasant. Solar backup, borehole water and 24/7 security. Walking distance to Sam Levy''s Village.', 'apartment', 'Harare', 'Mount Pleasant', '12 Arcturus Road, Mount Pleasant', -17.7639, 31.0556, 750, 2, 2, 95, true, 'active', ARRAY['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200','https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200','https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200'], ARRAY['Solar','Borehole','Furnished','WiFi','Parking','Security'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Avondale Executive Townhouse', '3-bedroom townhouse in a secure cluster. Fitted kitchen, double garage and a manicured garden. Close to Avondale Shopping Centre.', 'house', 'Harare', 'Avondale', '7 King George Road, Avondale', -17.7833, 31.0333, 1450, 3, 3, 180, false, 'active', ARRAY['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200','https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200'], ARRAY['Solar','Borehole','Garage','Garden','Security'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Borrowdale Lakeview Villa', 'Luxury 4-bedroom villa overlooking Borrowdale dam. Pool, staff quarters, generator and full backup power. Premium finishes throughout.', 'house', 'Harare', 'Borrowdale', '24 Crowhill Road, Borrowdale', -17.7339, 31.1042, 3200, 4, 4, 320, true, 'active', ARRAY['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200','https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200'], ARRAY['Pool','Solar','Generator','Borehole','Garage','Garden','Security','Furnished'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Bulawayo CBD Loft Studio', 'Stylish loft in the heart of Bulawayo. High ceilings, exposed brick, fast WiFi. Perfect for young professionals.', 'apartment', 'Bulawayo', 'CBD', '88 Joshua Mqabuko Nkomo Street, Bulawayo', -20.1539, 28.5806, 450, 1, 1, 55, true, 'active', ARRAY['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200','https://images.unsplash.com/photo-1494203484021-3c454daf695d?w=1200'], ARRAY['WiFi','Generator','CCTV','Furnished'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'NUST Scholar Hostel', 'Single rooms in a curated student hostel near NUST. Includes shared kitchen, study room, laundry and 24/7 security.', 'hostel', 'Bulawayo', 'Cement Road', 'Cement Road, near NUST', -20.0697, 28.6244, 120, 1, 1, 16, true, 'active', ARRAY['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200','https://images.unsplash.com/photo-1555854877-bab0e8b9b3c0?w=1200'], ARRAY['Student','Security','WiFi','Study area','Laundry'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'UZ Hostel Twin Room', 'Twin shared room within a verified hostel block. Walking distance to University of Zimbabwe Mt Pleasant campus.', 'hostel', 'Harare', 'Mount Pleasant', 'Churchill Avenue, near UZ', -17.7847, 31.0517, 90, 1, 1, 18, true, 'active', ARRAY['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200'], ARRAY['Student','Security','Shared kitchen','WiFi'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Victoria Falls Riverside Cottage', 'Charming 2-bed cottage walking distance to the Falls. Ideal for short stays, remote workers and families.', 'house', 'Victoria Falls', 'Riverside', 'Riverside Drive, Victoria Falls', -17.9244, 25.8567, 980, 2, 2, 110, true, 'active', ARRAY['https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200','https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200'], ARRAY['Furnished','WiFi','Garden','Solar','Tourism'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Mutare Family Home', 'Spacious 4-bedroom family home in Murambi. Big garden, double garage, close to schools.', 'house', 'Mutare', 'Murambi', 'Murambi Drive, Mutare', -18.9707, 32.6731, 850, 4, 3, 220, false, 'active', ARRAY['https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=1200','https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?w=1200'], ARRAY['Garage','Garden','Borehole','Security'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Highlands Garden Cottage', 'Self-contained cottage on a leafy Highlands stand. Solar geyser, pre-paid ZESA, ideal for a single or couple.', 'apartment', 'Harare', 'Highlands', '11 Crawford Road, Highlands', -17.7964, 31.0961, 520, 1, 1, 60, true, 'active', ARRAY['https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200'], ARRAY['Solar','Furnished','Garden','Security'], CURRENT_DATE),
  ('d67d9208-d5bd-4aec-a5b4-05782af2d33a', 'Gweru Midlands Apartment', 'Modern 2-bed apartment in central Gweru. Walking distance to Midlands State University satellite campus.', 'apartment', 'Gweru', 'CBD', 'Robert Mugabe Way, Gweru', -19.4500, 29.8167, 380, 2, 1, 75, false, 'active', ARRAY['https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=1200'], ARRAY['WiFi','Security','Student'], CURRENT_DATE);
