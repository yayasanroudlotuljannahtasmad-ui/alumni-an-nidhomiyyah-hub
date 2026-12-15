-- Server-side fund summary RPC so totals stay exact past 1,000 rows
CREATE OR REPLACE FUNCTION public.get_fund_summary()
RETURNS TABLE (
  fund_type text,
  total_income bigint,
  total_expense bigint,
  balance bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    t.fund_type,
    COALESCE(SUM(CASE WHEN t.tipe = 'Pemasukan' THEN t.nominal ELSE 0 END), 0)::bigint AS total_income,
    COALESCE(SUM(CASE WHEN t.tipe <> 'Pemasukan' THEN t.nominal ELSE 0 END), 0)::bigint AS total_expense,
    COALESCE(SUM(CASE WHEN t.tipe = 'Pemasukan' THEN t.nominal ELSE -t.nominal END), 0)::bigint AS balance
  FROM public.transactions t
  GROUP BY t.fund_type;
$$;

GRANT EXECUTE ON FUNCTION public.get_fund_summary() TO authenticated;
