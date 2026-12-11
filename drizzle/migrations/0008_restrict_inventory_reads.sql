DROP POLICY IF EXISTS inventory_public_read ON public.gmf_inventory;
REVOKE SELECT ON public.gmf_inventory FROM anon, authenticated;
CREATE POLICY inventory_admin_read ON public.gmf_inventory FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
GRANT SELECT ON public.gmf_inventory TO authenticated;