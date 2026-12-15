-- Public-safe RPC returning only the total count of verified alumni
CREATE OR REPLACE FUNCTION public.get_verified_alumni_count()
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer FROM public.profiles WHERE is_verified = true;
$$;

GRANT EXECUTE ON FUNCTION public.get_verified_alumni_count() TO anon, authenticated;
