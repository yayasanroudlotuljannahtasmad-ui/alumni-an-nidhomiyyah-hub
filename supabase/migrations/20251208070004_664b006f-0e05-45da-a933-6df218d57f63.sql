-- Create announcements storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('announcements', 'announcements', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for announcements bucket
CREATE POLICY "Admins can upload announcements images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'announcements' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update announcements images"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'announcements' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete announcements images"
ON storage.objects
FOR DELETE
USING (bucket_id = 'announcements' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view announcements images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'announcements');

-- Add RLS policies for gallery bucket (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND policyname = 'Admins can upload gallery images'
  ) THEN
    CREATE POLICY "Admins can upload gallery images"
    ON storage.objects
    FOR INSERT
    WITH CHECK (bucket_id = 'gallery' AND public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND policyname = 'Admins can delete gallery images'
  ) THEN
    CREATE POLICY "Admins can delete gallery images"
    ON storage.objects
    FOR DELETE
    USING (bucket_id = 'gallery' AND public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND policyname = 'Anyone can view gallery images'
  ) THEN
    CREATE POLICY "Anyone can view gallery images"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'gallery');
  END IF;
END $$;

-- Add RLS policies for articles bucket (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND policyname = 'Admins can upload articles images'
  ) THEN
    CREATE POLICY "Admins can upload articles images"
    ON storage.objects
    FOR INSERT
    WITH CHECK (bucket_id = 'articles' AND public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND policyname = 'Admins can delete articles images'
  ) THEN
    CREATE POLICY "Admins can delete articles images"
    ON storage.objects
    FOR DELETE
    USING (bucket_id = 'articles' AND public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND policyname = 'Anyone can view articles images'
  ) THEN
    CREATE POLICY "Anyone can view articles images"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'articles');
  END IF;
END $$;