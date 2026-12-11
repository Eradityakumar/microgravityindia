CREATE OR REPLACE FUNCTION public.gmf_test_fulfilment_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status='confirmed' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'confirmed') THEN
  IF NOT EXISTS(SELECT 1 FROM public.gmf_test_users WHERE user_id=NEW.user_id) THEN RAISE EXCEPTION 'Ticket confirmation is restricted to authorized test users'; END IF;
 END IF; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_test_fulfilment_guard() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_test_fulfilment BEFORE INSERT OR UPDATE ON public.gmf_registrations FOR EACH ROW EXECUTE FUNCTION public.gmf_test_fulfilment_guard();
CREATE OR REPLACE FUNCTION public.gmf_payment_safety() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.gmf_activation WHERE id=true AND payments_enabled AND test_mode) THEN RAISE EXCEPTION 'Payments are disabled'; END IF;
 SELECT user_id INTO u FROM public.gmf_registrations WHERE id=NEW.registration_id;
 IF NOT EXISTS(SELECT 1 FROM public.gmf_test_users WHERE user_id=u) THEN RAISE EXCEPTION 'Only authorized test users may create payment orders'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_payment_safety() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_payment_safety BEFORE INSERT OR UPDATE ON public.gmf_payment_orders FOR EACH ROW EXECUTE FUNCTION public.gmf_payment_safety();
CREATE OR REPLACE FUNCTION public.gmf_email_safety() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF NEW.status='sent' THEN RAISE EXCEPTION 'Real confirmation emails are disabled'; END IF; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.gmf_email_safety() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_email_safety BEFORE INSERT OR UPDATE ON public.gmf_notifications FOR EACH ROW EXECUTE FUNCTION public.gmf_email_safety();
CREATE OR REPLACE FUNCTION public.gmf_booth_safety() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 PERFORM 1 FROM public.gmf_inventory WHERE id=true FOR UPDATE;
 SELECT coalesce(sum(booth_count),0) INTO n FROM public.gmf_sponsorship_slots WHERE slot<>NEW.slot AND status<>'available';
 IF n+NEW.booth_count>7 THEN RAISE EXCEPTION 'Sponsorship booths must remain within the shared seven-booth sponsorship allocation'; END IF; RETURN NEW;
END $$;