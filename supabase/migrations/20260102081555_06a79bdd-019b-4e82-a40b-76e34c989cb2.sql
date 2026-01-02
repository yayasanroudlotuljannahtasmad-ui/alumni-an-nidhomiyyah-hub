-- Create alumni_products table
CREATE TABLE public.alumni_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  product_type TEXT NOT NULL CHECK (product_type IN ('karya', 'produk', 'jasa')),
  category TEXT NOT NULL,
  price NUMERIC DEFAULT 0,
  is_free BOOLEAN DEFAULT false,
  download_url TEXT,
  contact_whatsapp TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create product_images table
CREATE TABLE public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.alumni_products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.alumni_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

-- RLS Policies for alumni_products
-- Public can view active products
CREATE POLICY "Anyone can view active products"
ON public.alumni_products
FOR SELECT
USING (status = 'active');

-- Owner can view all their own products
CREATE POLICY "Owners can view all own products"
ON public.alumni_products
FOR SELECT
USING (auth.uid() = owner_id);

-- Verified alumni can insert products
CREATE POLICY "Verified alumni can insert products"
ON public.alumni_products
FOR INSERT
WITH CHECK (auth.uid() = owner_id AND is_verified_user(auth.uid()));

-- Owner can update own products
CREATE POLICY "Owners can update own products"
ON public.alumni_products
FOR UPDATE
USING (auth.uid() = owner_id);

-- Owner can delete own products
CREATE POLICY "Owners can delete own products"
ON public.alumni_products
FOR DELETE
USING (auth.uid() = owner_id);

-- Admin full access
CREATE POLICY "Admins can manage all products"
ON public.alumni_products
FOR ALL
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- RLS Policies for product_images
-- Anyone can view images of active products
CREATE POLICY "Anyone can view product images"
ON public.product_images
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.alumni_products 
    WHERE id = product_id AND (status = 'active' OR owner_id = auth.uid())
  )
);

-- Owner can insert images
CREATE POLICY "Owners can insert product images"
ON public.product_images
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.alumni_products 
    WHERE id = product_id AND owner_id = auth.uid()
  )
);

-- Owner can delete images
CREATE POLICY "Owners can delete product images"
ON public.product_images
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.alumni_products 
    WHERE id = product_id AND owner_id = auth.uid()
  )
);

-- Admin full access to images
CREATE POLICY "Admins can manage all product images"
ON public.product_images
FOR ALL
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Create storage bucket for products
INSERT INTO storage.buckets (id, name, public) VALUES ('products', 'products', true);

-- Storage policies for products bucket
CREATE POLICY "Anyone can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'products');

CREATE POLICY "Authenticated users can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'products' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update own product images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'products' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own product images"
ON storage.objects FOR DELETE
USING (bucket_id = 'products' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add updated_at trigger
CREATE TRIGGER handle_alumni_products_updated_at
  BEFORE UPDATE ON public.alumni_products
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Add audit log trigger
CREATE TRIGGER log_alumni_products_activity
  AFTER INSERT OR UPDATE OR DELETE ON public.alumni_products
  FOR EACH ROW
  EXECUTE FUNCTION public.log_admin_activity();