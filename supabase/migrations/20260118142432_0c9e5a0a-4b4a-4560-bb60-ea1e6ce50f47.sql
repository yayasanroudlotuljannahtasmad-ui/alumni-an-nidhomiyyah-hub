-- Create function to get organization balance (bypasses RLS)
CREATE OR REPLACE FUNCTION public.get_organization_balance()
RETURNS TABLE (general_balance NUMERIC, haul_balance NUMERIC)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_general NUMERIC := 0;
  v_haul NUMERIC := 0;
BEGIN
  -- Calculate general fund balance
  SELECT COALESCE(
    SUM(CASE WHEN tipe = 'Pemasukan' THEN nominal ELSE -nominal END), 
    0
  ) INTO v_general
  FROM transactions
  WHERE fund_type = 'general' OR fund_type IS NULL;
  
  -- Calculate haul fund balance
  SELECT COALESCE(
    SUM(CASE WHEN tipe = 'Pemasukan' THEN nominal ELSE -nominal END), 
    0
  ) INTO v_haul
  FROM transactions
  WHERE fund_type = 'haul';
  
  RETURN QUERY SELECT v_general, v_haul;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_organization_balance() TO authenticated;