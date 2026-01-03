-- Add monthly donation target column to profiles
ALTER TABLE public.profiles ADD COLUMN monthly_donation_target numeric DEFAULT 0;

-- Add donation period column to transactions for tracking monthly donations
ALTER TABLE public.transactions ADD COLUMN donation_period text;

-- Add index for faster querying of donation periods
CREATE INDEX idx_transactions_donation_period ON public.transactions(donation_period) WHERE donation_period IS NOT NULL;