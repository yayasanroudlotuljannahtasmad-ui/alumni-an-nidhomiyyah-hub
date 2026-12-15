-- Create html_pages table for custom single-page HTML hosting
CREATE TABLE IF NOT EXISTS public.html_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL DEFAULT 'Untitled Page',
  html_content text NOT NULL DEFAULT '<!DOCTYPE html><html><head><meta charset="utf-8"><title>New Page</title></head><body><h1>Hello World</h1></body></html>',
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  view_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT html_pages_slug_format CHECK (slug ~ '^[a-z0-9][a-z0-9-]{2,60}$'),
  CONSTRAINT html_pages_html_size CHECK (length(html_content) <= 10485760)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.html_pages TO authenticated;
GRANT SELECT ON public.html_pages TO anon;
GRANT ALL ON public.html_pages TO service_role;

ALTER TABLE public.html_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published html pages"
  ON public.html_pages FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Admins can manage all html pages"
  ON public.html_pages FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE INDEX IF NOT EXISTS idx_html_pages_user ON public.html_pages(user_id);
CREATE INDEX IF NOT EXISTS idx_html_pages_slug ON public.html_pages(slug) WHERE is_published = true;

CREATE OR REPLACE FUNCTION public.update_html_pages_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_html_pages_updated_at
  BEFORE UPDATE ON public.html_pages
  FOR EACH ROW EXECUTE FUNCTION public.update_html_pages_updated_at();

CREATE OR REPLACE FUNCTION public.set_html_pages_published_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_published = true AND (OLD.is_published = false OR OLD.published_at IS NULL) THEN
    NEW.published_at := now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_set_html_pages_published_at
  BEFORE UPDATE ON public.html_pages
  FOR EACH ROW EXECUTE FUNCTION public.set_html_pages_published_at();

CREATE OR REPLACE FUNCTION public.increment_html_page_views(p_page_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.html_pages
  SET view_count = view_count + 1
  WHERE id = p_page_id AND is_published = true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_html_page_views(uuid) TO anon, authenticated;
