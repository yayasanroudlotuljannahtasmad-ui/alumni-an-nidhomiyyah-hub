-- Tambah kolom updated_at ke tabel transactions
ALTER TABLE public.transactions 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Update existing rows untuk set updated_at dari created_at
UPDATE public.transactions 
SET updated_at = created_at 
WHERE updated_at IS NULL;