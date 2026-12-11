ALTER TABLE public.gmf_activation ADD COLUMN exhibitor_portal_enabled boolean NOT NULL DEFAULT false;

ALTER TABLE public.gmf_registrations DROP CONSTRAINT gmf_registrations_category_check;
ALTER TABLE public.gmf_registrations ADD CONSTRAINT gmf_registrations_category_check CHECK (category IN ('professional','student','research','association','guest','exhibitor'));
ALTER TABLE public.gmf_registrations DROP CONSTRAINT gmf_registrations_entitlements_check;
ALTER TABLE public.gmf_registrations ADD CONSTRAINT gmf_registrations_entitlements_check CHECK (entitlements <@ ARRAY['conference','panels','presentations','exhibition','workshops','business_connect','networking','food_village','exhibitor','vip']::text[]);
ALTER TABLE public.gmf_access_packages DROP CONSTRAINT IF EXISTS gmf_access_packages_category_check;
ALTER TABLE public.gmf_access_packages ADD CONSTRAINT gmf_access_packages_category_check CHECK (category IN ('professional','student','research','association','guest','sponsorship','exhibitor'));
ALTER TABLE public.gmf_access_packages DROP CONSTRAINT IF EXISTS gmf_access_packages_entitlements_check;
ALTER TABLE public.gmf_access_packages ADD CONSTRAINT gmf_access_packages_entitlements_check CHECK (entitlements <@ ARRAY['conference','panels','presentations','exhibition','workshops','business_connect','networking','food_village','exhibitor']::text[]);
INSERT INTO public.gmf_access_packages(category, entitlements) VALUES ('exhibitor', ARRAY['conference','panels','presentations','exhibition','workshops','business_connect','networking','food_village','exhibitor']) ON CONFLICT DO NOTHING;

CREATE TABLE public.gmf_exhibitors(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL CHECK (char_length(company) BETWEEN 2 AND 160),
  owner_email text NOT NULL UNIQUE CHECK (owner_email = lower(owner_email)),
  booth_type text NOT NULL CHECK (booth_type IN ('startup','standard','premium','flagship')),
  booth_count integer NOT NULL DEFAULT 1 CHECK (booth_count BETWEEN 1 AND 33),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','cancelled')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_exhibitors TO service_role;
ALTER TABLE public.gmf_exhibitors ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.gmf_exhibitor_passes(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibitor_id uuid NOT NULL REFERENCES public.gmf_exhibitors(id),
  registration_id uuid NOT NULL UNIQUE REFERENCES public.gmf_registrations(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_exhibitor_passes TO service_role;
ALTER TABLE public.gmf_exhibitor_passes ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.gmf_vip_grants(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid NOT NULL REFERENCES public.gmf_registrations(id),
  basis text NOT NULL CHECK (basis IN ('government','speaker','organizer','co_organizer','sponsor','exhibitor')),
  exhibitor_id uuid REFERENCES public.gmf_exhibitors(id),
  granted_by uuid NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  revoked_by uuid,
  CHECK ((basis = 'exhibitor') = (exhibitor_id IS NOT NULL))
);
CREATE UNIQUE INDEX gmf_vip_one_active_per_person ON public.gmf_vip_grants(registration_id) WHERE revoked_at IS NULL;
CREATE UNIQUE INDEX gmf_vip_one_active_per_exhibitor ON public.gmf_vip_grants(exhibitor_id) WHERE revoked_at IS NULL AND exhibitor_id IS NOT NULL;
GRANT ALL ON public.gmf_vip_grants TO service_role;
ALTER TABLE public.gmf_vip_grants ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.gmf_vip_audit(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor uuid NOT NULL,
  registration_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('grant','revoke','reassign')),
  basis text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_vip_audit TO service_role;
ALTER TABLE public.gmf_vip_audit ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.gmf_credential_checks(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_ref text NOT NULL,
  zone text NOT NULL,
  allowed boolean NOT NULL,
  reason text NOT NULL,
  checked_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_credential_checks TO service_role;
ALTER TABLE public.gmf_credential_checks ENABLE ROW LEVEL SECURITY;

-- Direct-sale exhibitor booths stay within 33 of the 50 booths (10 organizer + 7 sponsorship allocations).
CREATE OR REPLACE FUNCTION public.gmf_exhibitor_booth_limit() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 PERFORM 1 FROM public.gmf_inventory WHERE id=true FOR UPDATE;
 SELECT coalesce(sum(booth_count),0) INTO n FROM public.gmf_exhibitors WHERE id<>NEW.id AND status<>'cancelled';
 IF NEW.status<>'cancelled' AND n+NEW.booth_count>33 THEN RAISE EXCEPTION 'Exhibitor booths must remain within the 33 direct-sale booths of the 50-booth limit'; END IF;
 IF TG_OP='UPDATE' AND (SELECT count(*) FROM public.gmf_exhibitor_passes WHERE exhibitor_id=NEW.id) > NEW.booth_count*4 THEN RAISE EXCEPTION 'Booth count cannot fall below the passes already assigned'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_exhibitor_booth_limit() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_exhibitor_booth_limit BEFORE INSERT OR UPDATE ON public.gmf_exhibitors FOR EACH ROW EXECUTE FUNCTION public.gmf_exhibitor_booth_limit();

-- Exhibitor registrations follow the exhibitor portal switch; VIP never comes from the entitlement editor.
CREATE OR REPLACE FUNCTION public.gmf_registration_safety() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.gmf_activation;
BEGIN
 SELECT * INTO a FROM public.gmf_activation WHERE id=true;
 IF NEW.category IN('professional','association') THEN NEW.amount_minor=100000; ELSE NEW.amount_minor=0; END IF;
 IF TG_OP='INSERT' AND NEW.category='exhibitor' THEN
  IF NOT a.exhibitor_portal_enabled THEN RAISE EXCEPTION 'Exhibitor portal is not active'; END IF;
 ELSIF TG_OP='INSERT' AND NEW.category<>'guest' THEN
  IF NOT a.registration_enabled THEN RAISE EXCEPTION 'Registration Opening Soon'; END IF;
  IF NEW.category IN('student','research') AND NOT a.complimentary_enabled THEN RAISE EXCEPTION 'Complimentary Registration Opening Soon'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.gmf_test_users WHERE user_id=NEW.user_id) THEN RAISE EXCEPTION 'Only authorized test users may register'; END IF;
 END IF;
 IF 'vip' = ANY(NEW.entitlements) AND NOT EXISTS(SELECT 1 FROM public.gmf_vip_grants WHERE registration_id=NEW.id AND revoked_at IS NULL) THEN
  NEW.entitlements = array_remove(NEW.entitlements,'vip');
 END IF;
 IF NEW.status='confirmed' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'confirmed') THEN
  IF NOT a.ticketing_enabled THEN RAISE EXCEPTION 'Ticket issuance is disabled'; END IF;
  IF NEW.category IN('professional','association') AND NEW.payment_status<>'verified' THEN RAISE EXCEPTION 'Verified payment is required'; END IF;
 END IF;
 RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.gmf_assign_exhibitor_pass(p_owner uuid, p_owner_email text, p_name text, p_email text, p_organization text, p_role text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e public.gmf_exhibitors; rid uuid; n integer;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.gmf_activation WHERE id=true AND exhibitor_portal_enabled) THEN RAISE EXCEPTION 'Exhibitor portal is not active'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.gmf_test_users WHERE user_id=p_owner) THEN RAISE EXCEPTION 'Only authorized test users may use the exhibitor portal'; END IF;
 SELECT * INTO e FROM public.gmf_exhibitors WHERE owner_email=lower(p_owner_email) AND status='confirmed' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'No confirmed exhibitor is linked to this account'; END IF;
 SELECT count(*) INTO n FROM public.gmf_exhibitor_passes WHERE exhibitor_id=e.id;
 IF n >= e.booth_count*4 THEN RAISE EXCEPTION 'All complimentary passes for this booth allocation are assigned'; END IF;
 IF EXISTS(SELECT 1 FROM public.gmf_registrations WHERE email=lower(p_email)) THEN RAISE EXCEPTION 'This person already has a registration; duplicate participant records are not allowed'; END IF;
 INSERT INTO public.gmf_registrations(email,name,organization,role,category,status,consent,payment_status,entitlements)
 VALUES(lower(p_email),p_name,p_organization,p_role,'exhibitor','pending',true,'not_required',
  (SELECT entitlements FROM public.gmf_access_packages WHERE category='exhibitor')) RETURNING id INTO rid;
 INSERT INTO public.gmf_exhibitor_passes(exhibitor_id,registration_id) VALUES(e.id,rid);
 RETURN rid;
END $$;
REVOKE ALL ON FUNCTION public.gmf_assign_exhibitor_pass(uuid,text,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gmf_assign_exhibitor_pass(uuid,text,text,text,text,text) TO service_role;

-- One VIP entitlement per exhibiting company, chosen from its own passes; never an extra person.
CREATE OR REPLACE FUNCTION public.gmf_designate_exhibitor_vip(p_owner uuid, p_owner_email text, p_registration uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e public.gmf_exhibitors; prev uuid;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.gmf_activation WHERE id=true AND exhibitor_portal_enabled) THEN RAISE EXCEPTION 'Exhibitor portal is not active'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.gmf_test_users WHERE user_id=p_owner) THEN RAISE EXCEPTION 'Only authorized test users may use the exhibitor portal'; END IF;
 SELECT * INTO e FROM public.gmf_exhibitors WHERE owner_email=lower(p_owner_email) AND status='confirmed' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'No confirmed exhibitor is linked to this account'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.gmf_exhibitor_passes WHERE exhibitor_id=e.id AND registration_id=p_registration) THEN RAISE EXCEPTION 'VIP access must be assigned to one of this company''s four complimentary passes'; END IF;
 SELECT registration_id INTO prev FROM public.gmf_vip_grants WHERE exhibitor_id=e.id AND revoked_at IS NULL;
 IF prev = p_registration THEN RETURN; END IF;
 IF prev IS NOT NULL THEN
  UPDATE public.gmf_vip_grants SET revoked_at=now(), revoked_by=p_owner WHERE exhibitor_id=e.id AND revoked_at IS NULL;
  UPDATE public.gmf_registrations SET entitlements=array_remove(entitlements,'vip'), updated_at=now() WHERE id=prev;
  INSERT INTO public.gmf_vip_audit(actor,registration_id,action,basis,note) VALUES(p_owner,prev,'reassign','exhibitor','Exhibitor changed its designated representative');
 END IF;
 INSERT INTO public.gmf_vip_grants(registration_id,basis,exhibitor_id,granted_by) VALUES(p_registration,'exhibitor',e.id,p_owner);
 UPDATE public.gmf_registrations SET entitlements=array_append(array_remove(entitlements,'vip'),'vip'), updated_at=now() WHERE id=p_registration;
 INSERT INTO public.gmf_vip_audit(actor,registration_id,action,basis) VALUES(p_owner,p_registration,'grant','exhibitor');
END $$;
REVOKE ALL ON FUNCTION public.gmf_designate_exhibitor_vip(uuid,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gmf_designate_exhibitor_vip(uuid,text,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.gmf_admin_vip(p_admin uuid, p_registration uuid, p_basis text, p_action text, p_note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE g public.gmf_vip_grants;
BEGIN
 IF NOT public.has_role(p_admin,'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF p_action='grant' THEN
  IF p_basis NOT IN ('government','speaker','organizer','co_organizer','sponsor') THEN RAISE EXCEPTION 'Exhibitor VIP access is designated by the exhibiting company'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.gmf_registrations WHERE id=p_registration) THEN RAISE EXCEPTION 'Registration not found'; END IF;
  INSERT INTO public.gmf_vip_grants(registration_id,basis,granted_by) VALUES(p_registration,p_basis,p_admin);
  UPDATE public.gmf_registrations SET entitlements=array_append(array_remove(entitlements,'vip'),'vip'), updated_at=now() WHERE id=p_registration;
  INSERT INTO public.gmf_vip_audit(actor,registration_id,action,basis,note) VALUES(p_admin,p_registration,'grant',p_basis,p_note);
 ELSIF p_action='revoke' THEN
  UPDATE public.gmf_vip_grants SET revoked_at=now(), revoked_by=p_admin WHERE registration_id=p_registration AND revoked_at IS NULL RETURNING * INTO g;
  IF NOT FOUND THEN RAISE EXCEPTION 'No active VIP entitlement'; END IF;
  UPDATE public.gmf_registrations SET entitlements=array_remove(entitlements,'vip'), updated_at=now() WHERE id=p_registration;
  INSERT INTO public.gmf_vip_audit(actor,registration_id,action,basis,note) VALUES(p_admin,p_registration,'revoke',g.basis,p_note);
 ELSE RAISE EXCEPTION 'Unknown action'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.gmf_admin_vip(uuid,uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gmf_admin_vip(uuid,uuid,text,text,text) TO service_role;

-- Entrance verification: VIP requires a confirmed registration and an active, server-side grant.
CREATE OR REPLACE FUNCTION public.gmf_verify_credential(p_admin uuid, p_ticket text, p_zone text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.gmf_registrations; ok boolean := false; why text; need text;
BEGIN
 IF NOT public.has_role(p_admin,'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 need := CASE p_zone WHEN 'conference' THEN 'conference' WHEN 'exhibition' THEN 'exhibition' WHEN 'workshops' THEN 'workshops' WHEN 'business_connect' THEN 'business_connect' WHEN 'exhibitor' THEN 'exhibitor' WHEN 'vip' THEN 'vip' ELSE NULL END;
 IF need IS NULL THEN RAISE EXCEPTION 'Unknown access zone'; END IF;
 SELECT * INTO r FROM public.gmf_registrations WHERE ticket_ref=p_ticket;
 IF NOT FOUND THEN why := 'Credential not recognised';
 ELSIF r.status<>'confirmed' THEN why := 'Registration is not confirmed';
 ELSIF p_zone='vip' AND NOT EXISTS(SELECT 1 FROM public.gmf_vip_grants WHERE registration_id=r.id AND revoked_at IS NULL) THEN why := 'No active VIP Lounge entitlement';
 ELSIF NOT (need = ANY(r.entitlements)) THEN why := 'Credential does not include this access';
 ELSE ok := true; why := 'Access granted'; END IF;
 INSERT INTO public.gmf_credential_checks(ticket_ref,zone,allowed,reason,checked_by) VALUES(left(p_ticket,40),p_zone,ok,why,p_admin);
 RETURN jsonb_build_object('allowed',ok,'reason',why,'name',CASE WHEN ok THEN r.name END,'organization',CASE WHEN ok THEN r.organization END);
END $$;
REVOKE ALL ON FUNCTION public.gmf_verify_credential(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gmf_verify_credential(uuid,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.gmf_activation_update(p_admin uuid,p_flags jsonb,p_gst integer,p_merchant text,p_gstin text,p_address text,p_approval text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.has_role(p_admin,'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF p_approval <> 'AUTHORIZE TEST ACTIVATION' THEN RAISE EXCEPTION 'Explicit test activation authorization required'; END IF;
 UPDATE public.gmf_activation SET registration_enabled=coalesce((p_flags->>'registration_enabled')::boolean,false),complimentary_enabled=coalesce((p_flags->>'complimentary_enabled')::boolean,false),payments_enabled=coalesce((p_flags->>'payments_enabled')::boolean,false),ticketing_enabled=coalesce((p_flags->>'ticketing_enabled')::boolean,false),delegate_accounts_enabled=coalesce((p_flags->>'delegate_accounts_enabled')::boolean,false),business_connect_enabled=coalesce((p_flags->>'business_connect_enabled')::boolean,false),exhibitor_portal_enabled=coalesce((p_flags->>'exhibitor_portal_enabled')::boolean,false),emails_enabled=false,gst_rate=p_gst,merchant_name=p_merchant,merchant_gstin=p_gstin,merchant_address=p_address,updated_by=p_admin,updated_at=now() WHERE id=true;
 INSERT INTO public.gmf_activation_audit(admin_id,change) VALUES(p_admin,p_flags||jsonb_build_object('gst_rate',p_gst,'mode','test','emails_enabled',false));
END $$;

CREATE OR REPLACE FUNCTION public.gmf_public_commercial_status() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('registration_enabled',registration_enabled,'complimentary_enabled',complimentary_enabled,'delegate_accounts_enabled',delegate_accounts_enabled,'business_connect_enabled',business_connect_enabled,'exhibitor_portal_enabled',exhibitor_portal_enabled,'payments_enabled',false,'test_mode',true) FROM public.gmf_activation WHERE id=true $$;