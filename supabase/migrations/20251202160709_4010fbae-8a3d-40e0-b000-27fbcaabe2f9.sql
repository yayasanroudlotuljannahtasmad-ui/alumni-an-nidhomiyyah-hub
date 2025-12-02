-- Add fund_type column to transactions table
ALTER TABLE public.transactions 
ADD COLUMN fund_type text NOT NULL DEFAULT 'general';

-- Add check constraint for valid values
ALTER TABLE public.transactions 
ADD CONSTRAINT transactions_fund_type_check 
CHECK (fund_type IN ('general', 'haul'));

-- Create index for better query performance
CREATE INDEX idx_transactions_fund_type ON public.transactions(fund_type);