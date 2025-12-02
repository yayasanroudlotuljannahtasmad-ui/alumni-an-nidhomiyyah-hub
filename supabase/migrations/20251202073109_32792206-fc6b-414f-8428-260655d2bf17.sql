-- Create trigger for automatic user profile and role creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('gallery', 'gallery', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('articles', 'articles', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- RLS policies for avatars bucket
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Admins can manage all avatars"
ON storage.objects FOR ALL
USING (bucket_id = 'avatars' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- RLS policies for gallery bucket
CREATE POLICY "Public can view gallery"
ON storage.objects FOR SELECT
USING (bucket_id = 'gallery');

CREATE POLICY "Admins can manage gallery"
ON storage.objects FOR ALL
USING (bucket_id = 'gallery' AND public.has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for articles bucket
CREATE POLICY "Public can view article images"
ON storage.objects FOR SELECT
USING (bucket_id = 'articles');

CREATE POLICY "Admins can manage article images"
ON storage.objects FOR ALL
USING (bucket_id = 'articles' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Verified users can upload article images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'articles' 
  AND public.is_verified_user(auth.uid())
);