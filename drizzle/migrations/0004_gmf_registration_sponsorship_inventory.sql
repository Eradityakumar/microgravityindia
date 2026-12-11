CREATE TABLE public.gmf_inventory (id boolean PRIMARY KEY DEFAULT true CHECK(id), participant_limit integer NOT NULL DEFAULT 1000 CHECK(participant_limit=1000), confirmed_count integer NOT NULL DEFAULT 0 CHECK(confirmed_count BETWEEN 0 AND 1000), sponsorship_limit integer NOT NULL DEFAULT 2 CHECK(sponsorship_limit=2), sponsorship_remaining integer NOT NULL DEFAULT 2 CHECK(sponsorship_remaining BETWEEN 0 AND 2));
GRANT SELECT ON public.gmf_inventory TO anon,authenticated; GRANT ALL ON public.gmf_inventory TO service_role;
ALTER TABLE public.gmf_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY inventory_public_read ON public.gmf_inventory FOR SELECT TO anon,authenticated USING(true);
INSERT INTO public.gmf_inventory(id) VALUES(true);
CREATE TABLE public.gmf_access_packages(category text PRIMARY KEY CHECK(category IN ('professional','student','research','association','guest','sponsorship')), entitlements text[] NOT NULL DEFAULT ARRAY['conference','panels','presentations','exhibition','workshops','business_connect','networking','food_village'], CHECK(entitlements <@ ARRAY['conference','panels','presentations','exhibition','workshops','business_connect','networking','food_village','vip']::text[]));
GRANT ALL ON public.gmf_access_packages TO service_role; ALTER TABLE public.gmf_access_packages ENABLE ROW LEVEL SECURITY;
INSERT INTO public.gmf_access_packages(category) VALUES('professional'),('student'),('research'),('association'),('guest'),('sponsorship');
CREATE TABLE public.gmf_registrations(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid UNIQUE, email text UNIQUE NOT NULL CHECK(email=lower(email)), name text NOT NULL, organization text NOT NULL, role text NOT NULL DEFAULT '', category text NOT NULL CHECK(category IN ('professional','student','research','association','guest')), guest_roles text[] NOT NULL DEFAULT '{}', status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','payment_pending','waitlisted','confirmed','rejected','cancelled')), verification_note text NOT NULL DEFAULT '', reviewed_by uuid, reviewed_at timestamptz, entitlements text[] NOT NULL DEFAULT '{}', ticket_ref text UNIQUE, payment_status text NOT NULL DEFAULT 'unpaid' CHECK(payment_status IN ('unpaid','verified','not_required')), amount_minor integer NOT NULL DEFAULT 0 CHECK(amount_minor IN (0,100000)), consent boolean NOT NULL CHECK(consent), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), CHECK(entitlements <@ ARRAY['conference','panels','presentations','exhibition','workshops','business_connect','networking','food_village','vip']::text[]), CHECK(status<>'confirmed' OR (reviewed_by IS NOT NULL AND ticket_ref IS NOT NULL AND (category<>'professional' OR payment_status='verified'))));
GRANT ALL ON public.gmf_registrations TO service_role; ALTER TABLE public.gmf_registrations ENABLE ROW LEVEL SECURITY;
CREATE INDEX gmf_registration_status ON public.gmf_registrations(status,created_at);
CREATE TABLE public.gmf_sponsorship_enquiries(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reference text UNIQUE NOT NULL DEFAULT ('GMF-SP-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))), organization text NOT NULL, country text NOT NULL, sector text NOT NULL, contact_name text NOT NULL, position text NOT NULL, email text NOT NULL, phone text NOT NULL, website text NOT NULL DEFAULT '', objectives text NOT NULL, requirements text NOT NULL DEFAULT '', consent boolean NOT NULL CHECK(consent), status text NOT NULL DEFAULT 'enquiry_received' CHECK(status IN ('enquiry_received','under_discussion','proposal_issued','reserved','contracted','closed')), created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.gmf_sponsorship_enquiries TO service_role; ALTER TABLE public.gmf_sponsorship_enquiries ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.gmf_sponsorship_slots(slot integer PRIMARY KEY CHECK(slot IN(1,2)), enquiry_id uuid UNIQUE REFERENCES public.gmf_sponsorship_enquiries(id), status text NOT NULL DEFAULT 'available' CHECK(status IN ('available','reserved','contracted','closed')), benefits text[] NOT NULL DEFAULT '{}', booth_count integer NOT NULL DEFAULT 0 CHECK(booth_count BETWEEN 0 AND 50), agreement_note text NOT NULL DEFAULT '', CHECK((status='available' AND enquiry_id IS NULL) OR (status<>'available' AND enquiry_id IS NOT NULL)));
GRANT ALL ON public.gmf_sponsorship_slots TO service_role; ALTER TABLE public.gmf_sponsorship_slots ENABLE ROW LEVEL SECURITY;
INSERT INTO public.gmf_sponsorship_slots(slot) VALUES(1),(2);
CREATE TABLE public.gmf_bc_messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), meeting_id uuid NOT NULL REFERENCES public.bc_meetings(id), sender uuid NOT NULL, body text NOT NULL CHECK(char_length(body) BETWEEN 1 AND 2000), created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.gmf_bc_messages TO service_role; ALTER TABLE public.gmf_bc_messages ENABLE ROW LEVEL SECURITY;
CREATE INDEX gmf_message_meeting ON public.gmf_bc_messages(meeting_id,created_at);
CREATE OR REPLACE FUNCTION public.gmf_registration_capacity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer; before_confirmed boolean; after_confirmed boolean;
BEGIN
 before_confirmed := CASE WHEN TG_OP='INSERT' THEN false ELSE OLD.status='confirmed' END;
 after_confirmed := CASE WHEN TG_OP='DELETE' THEN false ELSE NEW.status='confirmed' END;
 IF before_confirmed IS DISTINCT FROM after_confirmed THEN
  SELECT confirmed_count INTO n FROM public.gmf_inventory WHERE id=true FOR UPDATE;
  IF after_confirmed THEN
   IF n>=1000 THEN RAISE EXCEPTION 'Participant capacity reached; use the waiting list'; END IF;
   UPDATE public.gmf_inventory SET confirmed_count=n+1 WHERE id=true;
  ELSE UPDATE public.gmf_inventory SET confirmed_count=n-1 WHERE id=true;
  END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_registration_capacity() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_capacity BEFORE INSERT OR UPDATE OR DELETE ON public.gmf_registrations FOR EACH ROW EXECUTE FUNCTION public.gmf_registration_capacity();
CREATE OR REPLACE FUNCTION public.gmf_review_registration(p_id uuid,p_admin uuid,p_action text,p_note text,p_entitlements text[]) RETURNS public.gmf_registrations LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.gmf_registrations; n integer;
BEGIN
 IF NOT public.has_role(p_admin,'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 SELECT confirmed_count INTO n FROM public.gmf_inventory WHERE id=true FOR UPDATE;
 SELECT * INTO r FROM public.gmf_registrations WHERE id=p_id FOR UPDATE;
 IF r.id IS NULL THEN RAISE EXCEPTION 'Registration not found'; END IF;
 IF p_action NOT IN('approve','reject','cancel','waitlist','entitlements') THEN RAISE EXCEPTION 'Invalid review action'; END IF;
 IF p_action='approve' THEN
  IF char_length(trim(p_note))<5 THEN RAISE EXCEPTION 'Record the affiliation verification before approval'; END IF;
  IF r.category='professional' AND r.payment_status<>'verified' THEN RAISE EXCEPTION 'Verified payment is required; checkout is not active'; END IF;
  IF r.status='confirmed' THEN RETURN r; END IF;
  UPDATE public.gmf_registrations SET status=CASE WHEN n>=1000 THEN 'waitlisted' ELSE 'confirmed' END,verification_note=p_note,reviewed_by=p_admin,reviewed_at=now(),entitlements=p_entitlements,payment_status=CASE WHEN category='professional' THEN payment_status ELSE 'not_required' END,ticket_ref=CASE WHEN n>=1000 THEN NULL ELSE COALESCE(ticket_ref,'GMF-IN-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,16))) END,updated_at=now() WHERE id=p_id RETURNING * INTO r;
 ELSIF p_action='entitlements' THEN
  IF r.status<>'confirmed' THEN RAISE EXCEPTION 'Only confirmed participant entitlements can be edited'; END IF;
  UPDATE public.gmf_registrations SET entitlements=p_entitlements,reviewed_by=p_admin,updated_at=now() WHERE id=p_id RETURNING * INTO r;
 ELSE
  UPDATE public.gmf_registrations SET status=CASE p_action WHEN 'reject' THEN 'rejected' WHEN 'cancel' THEN 'cancelled' ELSE 'waitlisted' END,reviewed_by=p_admin,reviewed_at=now(),verification_note=p_note,entitlements='{}',updated_at=now() WHERE id=p_id RETURNING * INTO r;
 END IF;
 RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.gmf_review_registration(uuid,uuid,text,text,text[]) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.gmf_review_registration(uuid,uuid,text,text,text[]) TO service_role;
CREATE OR REPLACE FUNCTION public.gmf_sponsor_inventory() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE used integer; booths integer;
BEGIN
 PERFORM 1 FROM public.gmf_inventory WHERE id=true FOR UPDATE;
 SELECT count(*),coalesce(sum(booth_count),0) INTO used,booths FROM public.gmf_sponsorship_slots WHERE status<>'available';
 IF used>2 OR booths>50 THEN RAISE EXCEPTION 'Sponsorship or exhibition capacity exceeded'; END IF;
 UPDATE public.gmf_inventory SET sponsorship_remaining=2-used WHERE id=true;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.gmf_sponsor_inventory() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER gmf_sponsor_count AFTER INSERT OR UPDATE OR DELETE ON public.gmf_sponsorship_slots FOR EACH ROW EXECUTE FUNCTION public.gmf_sponsor_inventory();
CREATE OR REPLACE FUNCTION public.gmf_allocate_sponsor(p_slot integer,p_enquiry uuid,p_status text,p_note text,p_benefits text[],p_booths integer,p_admin uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.has_role(p_admin,'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 PERFORM 1 FROM public.gmf_inventory WHERE id=true FOR UPDATE;
 IF p_status NOT IN('available','reserved','contracted','closed') THEN RAISE EXCEPTION 'Invalid sponsorship status'; END IF;
 IF p_status<>'available' AND char_length(trim(p_note))<5 THEN RAISE EXCEPTION 'Approved agreement or reservation note required'; END IF;
 IF EXISTS(SELECT 1 FROM public.gmf_sponsorship_slots WHERE slot=p_slot AND enquiry_id IS NOT NULL AND enquiry_id IS DISTINCT FROM p_enquiry AND p_status<>'available') THEN RAISE EXCEPTION 'Release the existing allocation before replacing it'; END IF;
 UPDATE public.gmf_sponsorship_slots SET enquiry_id=CASE WHEN p_status='available' THEN NULL ELSE p_enquiry END,status=p_status,agreement_note=p_note,benefits=p_benefits,booth_count=CASE WHEN p_status='available' THEN 0 ELSE p_booths END WHERE slot=p_slot;
 IF NOT FOUND THEN RAISE EXCEPTION 'Only two sponsorship slots exist'; END IF;
 IF p_status<>'available' THEN UPDATE public.gmf_sponsorship_enquiries SET status=p_status WHERE id=p_enquiry; END IF;
END $$;
REVOKE ALL ON FUNCTION public.gmf_allocate_sponsor(integer,uuid,text,text,text[],integer,uuid) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.gmf_allocate_sponsor(integer,uuid,text,text,text[],integer,uuid) TO service_role;