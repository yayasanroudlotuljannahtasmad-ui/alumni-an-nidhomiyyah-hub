-- Add policy to allow admins to insert articles
CREATE POLICY "Admins can insert articles" 
ON public.articles 
FOR INSERT 
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Create videos table for video gallery
CREATE TABLE public.videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  video_id TEXT NOT NULL,
  description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on videos
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- Public can view published videos
CREATE POLICY "Anyone can view published videos" 
ON public.videos 
FOR SELECT 
USING (is_published = true);

-- Admins can manage all videos
CREATE POLICY "Admins can manage videos" 
ON public.videos 
FOR ALL 
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));