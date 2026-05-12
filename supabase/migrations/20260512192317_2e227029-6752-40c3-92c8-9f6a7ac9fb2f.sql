
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
-- has_role still callable by authenticated users (needed in RLS via security definer; safe)

DROP POLICY IF EXISTS "Property images public read" ON storage.objects;
CREATE POLICY "Property images public read" ON storage.objects FOR SELECT
  USING (bucket_id = 'property-images' AND (storage.foldername(name))[1] IS NOT NULL);
