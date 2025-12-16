-- Create hero_settings table for dynamic hero image management
CREATE TABLE public.hero_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT,
  subtitle TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.hero_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view active hero settings"
ON public.hero_settings
FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage hero settings"
ON public.hero_settings
FOR ALL
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Create storage bucket for hero images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('hero', 'hero', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for hero bucket
CREATE POLICY "Hero images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'hero');

CREATE POLICY "Admins can upload hero images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'hero' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update hero images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'hero' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete hero images"
ON storage.objects FOR DELETE
USING (bucket_id = 'hero' AND has_role(auth.uid(), 'admin'));

-- Smart Audit Logging Function
CREATE OR REPLACE FUNCTION public.log_admin_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_action_type audit_action_type;
  v_details TEXT;
  v_record RECORD;
  v_identifier TEXT;
BEGIN
  -- Get current user ID
  v_user_id := auth.uid();
  
  -- Skip if no user (system operations)
  IF v_user_id IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;
  
  -- Check if user is admin
  IF NOT has_role(v_user_id, 'admin') THEN
    RETURN COALESCE(NEW, OLD);
  END IF;
  
  -- Determine action type
  IF TG_OP = 'INSERT' THEN
    v_action_type := 'CREATE';
    v_record := NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    v_action_type := 'UPDATE';
    v_record := NEW;
  ELSIF TG_OP = 'DELETE' THEN
    v_action_type := 'DELETE';
    v_record := OLD;
  END IF;
  
  -- Try to get identifier from common columns
  v_identifier := COALESCE(
    v_record.title,
    v_record.full_name,
    v_record.name,
    v_record.caption,
    v_record.keterangan,
    v_record.id::TEXT
  );
  
  -- Build details message
  v_details := CASE TG_OP
    WHEN 'INSERT' THEN 'Menambahkan ' || TG_TABLE_NAME || ': ' || v_identifier
    WHEN 'UPDATE' THEN 'Mengubah ' || TG_TABLE_NAME || ': ' || v_identifier
    WHEN 'DELETE' THEN 'Menghapus ' || TG_TABLE_NAME || ': ' || v_identifier
  END;
  
  -- Insert audit log
  INSERT INTO public.audit_logs (admin_id, action_type, target_module, details)
  VALUES (v_user_id, v_action_type, TG_TABLE_NAME, v_details);
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Apply triggers to all main tables (excluding audit_logs itself)

-- Articles trigger
DROP TRIGGER IF EXISTS audit_articles ON public.articles;
CREATE TRIGGER audit_articles
AFTER INSERT OR UPDATE OR DELETE ON public.articles
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();

-- Videos trigger
DROP TRIGGER IF EXISTS audit_videos ON public.videos;
CREATE TRIGGER audit_videos
AFTER INSERT OR UPDATE OR DELETE ON public.videos
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();

-- Gallery trigger
DROP TRIGGER IF EXISTS audit_gallery ON public.gallery;
CREATE TRIGGER audit_gallery
AFTER INSERT OR UPDATE OR DELETE ON public.gallery
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();

-- Pages trigger
DROP TRIGGER IF EXISTS audit_pages ON public.pages;
CREATE TRIGGER audit_pages
AFTER INSERT OR UPDATE OR DELETE ON public.pages
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();

-- Transactions trigger
DROP TRIGGER IF EXISTS audit_transactions ON public.transactions;
CREATE TRIGGER audit_transactions
AFTER INSERT OR UPDATE OR DELETE ON public.transactions
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();

-- Announcements trigger
DROP TRIGGER IF EXISTS audit_announcements ON public.announcements;
CREATE TRIGGER audit_announcements
AFTER INSERT OR UPDATE OR DELETE ON public.announcements
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();

-- Profiles trigger (for admin edits)
DROP TRIGGER IF EXISTS audit_profiles ON public.profiles;
CREATE TRIGGER audit_profiles
AFTER INSERT OR UPDATE OR DELETE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();

-- Hero settings trigger
DROP TRIGGER IF EXISTS audit_hero_settings ON public.hero_settings;
CREATE TRIGGER audit_hero_settings
AFTER INSERT OR UPDATE OR DELETE ON public.hero_settings
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();