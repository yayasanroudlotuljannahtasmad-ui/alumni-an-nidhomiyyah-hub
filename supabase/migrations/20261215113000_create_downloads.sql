-- Create downloads table for LPJ PDFs and community documents (Google Drive / external URLs)
CREATE TABLE IF NOT EXISTS public.downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'LPJ Kegiatan',
  period_year text,
  file_url text NOT NULL,
  file_size text,
  visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'alumni')),
  is_published boolean NOT NULL DEFAULT true,
  download_count integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.downloads TO authenticated;
GRANT SELECT ON public.downloads TO anon;
GRANT ALL ON public.downloads TO service_role;

ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view public published downloads"
  ON public.downloads FOR SELECT
  TO anon, authenticated
  USING (is_published = true AND visibility = 'public');

CREATE POLICY "Authenticated users can view alumni published downloads"
  ON public.downloads FOR SELECT
  TO authenticated
  USING (is_published = true AND visibility = 'alumni');

CREATE POLICY "Admins can manage all downloads"
  ON public.downloads FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE INDEX IF NOT EXISTS idx_downloads_published_visibility
  ON public.downloads(is_published, visibility, created_at DESC);

CREATE OR REPLACE FUNCTION public.update_downloads_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_downloads_updated_at
  BEFORE UPDATE ON public.downloads
  FOR EACH ROW EXECUTE FUNCTION public.update_downloads_updated_at();

CREATE OR REPLACE FUNCTION public.increment_download_count(p_download_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.downloads
  SET download_count = download_count + 1
  WHERE id = p_download_id
    AND is_published = true
    AND (visibility = 'public' OR auth.uid() IS NOT NULL);
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_download_count(uuid) TO anon, authenticated;
