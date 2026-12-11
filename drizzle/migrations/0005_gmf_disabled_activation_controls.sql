CREATE TABLE public.gmf_activation(id boolean PRIMARY KEY DEFAULT true CHECK(id),registration_enabled boolean NOT NULL DEFAULT false,complimentary_enabled boolean NOT NULL DEFAULT false,payments_enabled boolean NOT NULL DEFAULT false,ticketing_enabled boolean NOT NULL DEFAULT false,delegate_accounts_enabled boolean NOT NULL DEFAULT false,business_connect_enabled boolean NOT NULL DEFAULT false,emails_enabled boolean NOT NULL DEFAULT false,test_mode boolean NOT NULL DEFAULT true CHECK(test_mode),gst_rate integer NOT NULL DEFAULT 0 CHECK(gst_rate IN(0,18)),merchant_name text NOT NULL DEFAULT '',merchant_gstin text NOT NULL DEFAULT '',merchant_address text NOT NULL DEFAULT '',updated_by uuid,updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.gmf_activation TO authenticated; GRANT ALL ON public.gmf_activation TO service_role; ALTER TABLE public.gmf_activation ENABLE ROW LEVEL SECURITY; CREATE POLICY activation_admin_read ON public.gmf_activation FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin')); INSERT INTO public.gmf_activation(id) VALUES(true);
CREATE TABLE public.gmf_activation_audit(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),admin_id uuid NOT NULL,change jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now()); GRANT ALL ON public.gmf_activation_audit TO service_role; ALTER TABLE public.gmf_activation_audit ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.gmf_test_users(user_id uuid PRIMARY KEY,authorized_by uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now()); GRANT ALL ON public.gmf_test_users TO service_role; ALTER TABLE public.gmf_test_users ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.gmf_payment_orders(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),registration_id uuid UNIQUE NOT NULL REFERENCES public.gmf_registrations(id),provider_order_id text UNIQUE,provider_payment_id text UNIQUE,status text NOT NULL DEFAULT 'pending' CHECK(status IN('pending','paid','refund_required')),amount_minor integer NOT NULL DEFAULT 100000 CHECK(amount_minor=100000),currency text NOT NULL DEFAULT 'INR' CHECK(currency='INR'),test_mode boolean NOT NULL DEFAULT true CHECK(test_mode),gst_rate integer NOT NULL CHECK(gst_rate IN(0,18)),base_minor integer NOT NULL,gst_minor integer NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),CHECK(base_minor+gst_minor=100000),CHECK((gst_rate=18 AND base_minor=84746 AND gst_minor=15254) OR (gst_rate=0 AND base_minor=100000 AND gst_minor=0)));
GRANT ALL ON public.gmf_payment_orders TO service_role; ALTER TABLE public.gmf_payment_orders ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.gmf_invoices(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),registration_id uuid UNIQUE NOT NULL REFERENCES public.gmf_registrations(id),payment_order_id uuid UNIQUE REFERENCES public.gmf_payment_orders(id),invoice_ref text UNIQUE NOT NULL,document jsonb NOT NULL,test_mode boolean NOT NULL DEFAULT true CHECK(test_mode),created_at timestamptz NOT NULL DEFAULT now()); GRANT ALL ON public.gmf_invoices TO service_role; ALTER TABLE public.gmf_invoices ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.gmf_notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),registration_id uuid NOT NULL REFERENCES public.gmf_registrations(id),kind text NOT NULL DEFAULT 'confirmation',status text NOT NULL DEFAULT 'held' CHECK(status IN('held','sent')),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(registration_id,kind)); GRANT ALL ON public.gmf_notifications TO service_role; ALTER TABLE public.gmf_notifications ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.gmf_public_commercial_status() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('registration_enabled',registration_enabled,'complimentary_enabled',complimentary_enabled,'delegate_accounts_enabled',delegate_accounts_enabled,'business_connect_enabled',business_connect_enabled,'payments_enabled',false,'test_mode',true) FROM public.gmf_activation WHERE id=true $$;
REVOKE ALL ON FUNCTION public.gmf_public_commercial_status() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.gmf_public_commercial_status() TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.gmf_activation_update(p_admin uuid,p_flags jsonb,p_gst integer,p_merchant text,p_gstin text,p_address text,p_approval text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.has_role(p_admin,'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF p_approval <> 'AUTHORIZE TEST ACTIVATION' THEN RAISE EXCEPTION 'Explicit test activation authorization required'; END IF;
 UPDATE public.gmf_activation SET registration_enabled=coalesce((p_flags->>'registration_enabled')::boolean,false),complimentary_enabled=coalesce((p_flags->>'complimentary_enabled')::boolean,false),payments_enabled=coalesce((p_flags->>'payments_enabled')::boolean,false),ticketing_enabled=coalesce((p_flags->>'ticketing_enabled')::boolean,false),delegate_accounts_enabled=coalesce((p_flags->>'delegate_accounts_enabled')::boolean,false),business_connect_enabled=coalesce((p_flags->>'business_connect_enabled')::boolean,false),emails_enabled=false,gst_rate=p_gst,merchant_name=p_merchant,merchant_gstin=p_gstin,merchant_address=p_address,updated_by=p_admin,updated_at=now() WHERE id=true;
 INSERT INTO public.gmf_activation_audit(admin_id,change) VALUES(p_admin,p_flags||jsonb_build_object('gst_rate',p_gst,'mode','test','emails_enabled',false));
END $$;
REVOKE ALL ON FUNCTION public.gmf_activation_update(uuid,jsonb,integer,text,text,text,text) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.gmf_activation_update(uuid,jsonb,integer,text,text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.gmf_registration_safety() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.gmf_activation;
BEGIN
 SELECT * INTO a FROM public.gmf_activation WHERE id=true;
 IF NEW.category IN('professional','association') THEN NEW.amount_minor=100000; ELSE NEW.amount_minor=0; END IF;
 IF TG_OP='INSERT' AND NEW.category<>'guest' THEN
  IF NOT a.registration_enabled THEN RAISE EXCEPTION 'Registration Opening Soon'; END IF;
  IF NEW.category IN('student','research') AND NOT a.complimentary_enabled THEN RAISE EXCEPTION 'Complimentary Registration Opening Soon'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.gmf_test_users WHERE user_id=NEW.user_id) THEN RAISE EXCEPTION 'Only authorized test users may register'; END IF;
 END IF;
 IF NEW.status='confirmed' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'confirmed') THEN
  IF NOT a.ticketing_enabled THEN RAISE EXCEPTION 'Ticket issuance is disabled'; END IF;
  IF NEW.category IN('professional','association') AND NEW.payment_status<>'verified' THEN RAISE EXCEPTION 'Verified payment is required'; END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_registration_safety() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_registration_safety BEFORE INSERT OR UPDATE ON public.gmf_registrations FOR EACH ROW EXECUTE FUNCTION public.gmf_registration_safety();
CREATE OR REPLACE FUNCTION public.gmf_registration_outputs() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status='confirmed' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'confirmed') THEN
  INSERT INTO public.gmf_notifications(registration_id) VALUES(NEW.id) ON CONFLICT DO NOTHING;
 END IF; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_registration_outputs() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_registration_outputs AFTER INSERT OR UPDATE ON public.gmf_registrations FOR EACH ROW EXECUTE FUNCTION public.gmf_registration_outputs();
CREATE OR REPLACE FUNCTION public.gmf_booth_safety() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 SELECT coalesce(sum(booth_count),0) INTO n FROM public.gmf_sponsorship_slots WHERE slot<>NEW.slot AND status<>'available';
 IF n+NEW.booth_count>7 THEN RAISE EXCEPTION 'Sponsorship booths must remain within the shared seven-booth sponsorship allocation'; END IF; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_booth_safety() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_booth_safety BEFORE INSERT OR UPDATE ON public.gmf_sponsorship_slots FOR EACH ROW EXECUTE FUNCTION public.gmf_booth_safety();