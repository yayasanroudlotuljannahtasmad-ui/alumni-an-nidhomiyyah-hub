-- RLS policies for bendahara role (finance, donors, LPJ downloads, and audit logs)
CREATE POLICY "Bendahara can manage all transactions"
  ON public.transactions FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'bendahara'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'bendahara'::public.app_role));

CREATE POLICY "Bendahara can manage external donors"
  ON public.external_donors FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'bendahara'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'bendahara'::public.app_role));

CREATE POLICY "Bendahara can manage financial records"
  ON public.financial_records FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'bendahara'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'bendahara'::public.app_role));

CREATE POLICY "Bendahara can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'bendahara'::public.app_role));

CREATE POLICY "Bendahara can insert audit logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'bendahara'::public.app_role));

CREATE POLICY "Bendahara can manage downloads"
  ON public.downloads FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'bendahara'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'bendahara'::public.app_role));
