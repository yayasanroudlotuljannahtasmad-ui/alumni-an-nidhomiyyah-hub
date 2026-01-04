-- Create external_donors table for non-alumni donors
CREATE TABLE public.external_donors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  monthly_donation_target NUMERIC DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.external_donors ENABLE ROW LEVEL SECURITY;

-- Create policies - only admins can manage external donors
CREATE POLICY "Admins can manage external donors"
ON public.external_donors
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at
CREATE TRIGGER update_external_donors_updated_at
BEFORE UPDATE ON public.external_donors
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Add external_donor_id column to transactions table
ALTER TABLE public.transactions
ADD COLUMN external_donor_id UUID REFERENCES public.external_donors(id);

-- Add audit logging trigger
CREATE TRIGGER audit_external_donors
AFTER INSERT OR UPDATE OR DELETE ON public.external_donors
FOR EACH ROW EXECUTE FUNCTION public.log_admin_activity();