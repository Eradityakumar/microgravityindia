-- GMF India 2027 Phase 2 Platform Schema
-- Extends existing tables cleanly without removing or resetting existing data.

-- 1. Granular staff role assignments (Super Admin, Event Admin, Registration Manager, Exhibition Manager, Sponsorship Manager, Scientific Reviewer, Check-in Staff)
CREATE TABLE IF NOT EXISTS public.gmf_staff_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  staff_role text NOT NULL CHECK (
    staff_role IN (
      'super_admin',
      'event_admin',
      'registration_manager',
      'exhibition_manager',
      'sponsorship_manager',
      'scientific_reviewer',
      'checkin_staff'
    )
  ),
  assigned_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_staff_roles TO service_role;
ALTER TABLE public.gmf_staff_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_staff_role(_user_id uuid, _roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    (_user_id = auth.uid() OR auth.role() = 'service_role')
    AND (
      EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = 'admin')
      OR EXISTS (
        SELECT 1 FROM public.gmf_staff_roles
        WHERE user_id = _user_id AND staff_role = ANY(_roles)
      )
    );
$$;
REVOKE ALL ON FUNCTION public.has_staff_role(uuid, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_staff_role(uuid, text[]) TO authenticated, service_role;

-- 2. Centralized Event Settings
CREATE TABLE IF NOT EXISTS public.gmf_event_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  event_name text NOT NULL DEFAULT 'Global Microgravity Forum India 2027',
  short_name text NOT NULL DEFAULT 'GMF India 2027',
  theme text NOT NULL DEFAULT 'Beyond Gravity. Beyond Borders.',
  proposed_dates text NOT NULL DEFAULT '15–16 February 2027',
  dates_confirmed boolean NOT NULL DEFAULT false,
  start_iso text NOT NULL DEFAULT '2027-02-15T09:00:00+05:30',
  end_iso text NOT NULL DEFAULT '2027-02-16T18:30:00+05:30',
  venue_name text NOT NULL DEFAULT 'Cambridge Institute of Technology',
  venue_city text NOT NULL DEFAULT 'Bengaluru, Karnataka, India',
  venue_confirmed boolean NOT NULL DEFAULT false,
  duration_days integer NOT NULL DEFAULT 2 CHECK (duration_days BETWEEN 1 AND 7),
  target_participants integer NOT NULL DEFAULT 1000,
  target_booths integer NOT NULL DEFAULT 50,
  proposed_workshops integer NOT NULL DEFAULT 8,
  proposed_presentations integer NOT NULL DEFAULT 36,
  target_b2b_meetings text NOT NULL DEFAULT '200+',
  focus_areas text[] NOT NULL DEFAULT ARRAY[
    'Microgravity research',
    'Space technology',
    'Aerospace',
    'Scientific research',
    'Advanced manufacturing',
    'International collaboration',
    'Industry and academic partnerships'
  ],
  abstract_portal_enabled boolean NOT NULL DEFAULT false,
  abstract_deadline text NOT NULL DEFAULT 'To be announced after scientific committee approval',
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_event_settings TO service_role;
ALTER TABLE public.gmf_event_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.gmf_event_settings (id) VALUES (true) ON CONFLICT DO NOTHING;

-- 3. Organising Partners
CREATE TABLE IF NOT EXISTS public.gmf_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 160),
  slug text NOT NULL UNIQUE,
  logo_url text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (
    category IN (
      'principal_organizer',
      'co_organizer',
      'academic_partner',
      'industry_partner',
      'ecosystem_partner'
    )
  ),
  website_url text NOT NULL DEFAULT '',
  confirmation_status text NOT NULL DEFAULT 'prospective' CHECK (
    confirmation_status IN ('prospective', 'pending', 'confirmed', 'declined')
  ),
  display_order integer NOT NULL DEFAULT 100,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT published OR confirmation_status = 'confirmed')
);
GRANT ALL ON public.gmf_partners TO service_role;
ALTER TABLE public.gmf_partners ENABLE ROW LEVEL SECURITY;

-- 4. Speakers & Panel Members
CREATE TABLE IF NOT EXISTS public.gmf_speakers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 140),
  designation text NOT NULL DEFAULT '',
  organization text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  session_title text NOT NULL DEFAULT '',
  session_details text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (
    category IN ('keynote', 'scientific', 'industry', 'panel', 'international_delegate')
  ),
  confirmation_status text NOT NULL DEFAULT 'prospective' CHECK (
    confirmation_status IN ('prospective', 'invited', 'confirmed', 'declined')
  ),
  published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT published OR confirmation_status = 'confirmed')
);
GRANT ALL ON public.gmf_speakers TO service_role;
ALTER TABLE public.gmf_speakers ENABLE ROW LEVEL SECURITY;

-- 5. Conference Programme Sessions
CREATE TABLE IF NOT EXISTS public.gmf_programme_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day integer NOT NULL CHECK (day IN (1, 2)),
  session_date text NOT NULL CHECK (session_date IN ('2027-02-15', '2027-02-16')),
  start_time text NOT NULL DEFAULT 'TBA',
  end_time text NOT NULL DEFAULT 'TBA',
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 240),
  category text NOT NULL CHECK (
    category IN (
      'scientific_workshop',
      'company_presentation',
      'keynote',
      'panel_discussion',
      'international_conference',
      'b2b_meeting',
      'scientific_meeting',
      'industry_exhibition',
      'networking'
    )
  ),
  description text NOT NULL DEFAULT '',
  room text NOT NULL DEFAULT 'To be announced',
  speaker_summary text NOT NULL DEFAULT 'Programme to be announced',
  published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_programme_sessions TO service_role;
ALTER TABLE public.gmf_programme_sessions ENABLE ROW LEVEL SECURITY;

-- 6. Ticket Categories & Extended Registration Support
CREATE TABLE IF NOT EXISTS public.gmf_ticket_categories (
  code text PRIMARY KEY CHECK (code IN ('visitor', 'silver', 'gold', 'platinum', 'complimentary')),
  name text NOT NULL,
  price_minor integer NOT NULL CHECK (price_minor >= 0),
  duration_label text NOT NULL,
  benefits text[] NOT NULL DEFAULT '{}',
  description text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_ticket_categories TO service_role;
ALTER TABLE public.gmf_ticket_categories ENABLE ROW LEVEL SECURITY;

INSERT INTO public.gmf_ticket_categories (code, name, price_minor, duration_label, benefits, description, active, sort_order)
VALUES
  ('visitor', 'Visitor Pass', 50000, 'One-day access', ARRAY['One-day access', 'Exhibition stalls', 'Open forum'], 'Proposed single-day visitor access covering exhibition stalls and the open forum.', false, 1),
  ('silver', 'Silver Pass', 80000, 'Two-day access', ARRAY['Two-day access', 'Open forum'], 'Proposed two-day conference open forum access.', false, 2),
  ('gold', 'Gold Pass', 250000, 'Two-day access', ARRAY['Two-day access', 'Silver Pass benefits', 'Scientific workshops', 'Panel discussions', 'Lounge access'], 'Proposed full two-day pass including Silver Pass benefits, scientific workshops, panel discussions, and lounge access.', false, 3),
  ('platinum', 'Platinum Pass', 500000, 'Two-day access', ARRAY['Two-day access', 'Gold Pass benefits', 'Lounge access', 'VIP access', 'Food'], 'Proposed executive two-day pass including Gold Pass benefits, lounge access, VIP access, and food.', false, 4),
  ('complimentary', 'Complimentary (Students, Colleges & R&D)', 0, 'Two-day access (subject to approval)', ARRAY['Two-day access', 'Subject to affiliation verification'], 'Complimentary registration for eligible students, colleges, and research organisations subject to committee approval.', false, 5)
ON CONFLICT (code) DO NOTHING;

ALTER TABLE public.gmf_registrations
  ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS pass_code text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS checked_in_at timestamptz,
  ADD COLUMN IF NOT EXISTS checked_in_by uuid;

ALTER TABLE public.gmf_registrations DROP CONSTRAINT IF EXISTS gmf_registrations_amount_minor_check;
ALTER TABLE public.gmf_registrations
  ADD CONSTRAINT gmf_registrations_amount_minor_check
  CHECK (amount_minor IN (0, 50000, 80000, 100000, 250000, 500000));

ALTER TABLE public.gmf_registrations DROP CONSTRAINT IF EXISTS gmf_registrations_pass_code_check;
ALTER TABLE public.gmf_registrations
  ADD CONSTRAINT gmf_registrations_pass_code_check
  CHECK (pass_code IN ('', 'visitor', 'silver', 'gold', 'platinum', 'complimentary'));

-- Allow approved pass prices & accurate 18% inclusive GST on gmf_payment_orders
ALTER TABLE public.gmf_payment_orders DROP CONSTRAINT IF EXISTS gmf_payment_orders_amount_minor_check;
ALTER TABLE public.gmf_payment_orders DROP CONSTRAINT IF EXISTS gmf_payment_orders_check;
ALTER TABLE public.gmf_payment_orders DROP CONSTRAINT IF EXISTS gmf_payment_orders_check1;
ALTER TABLE public.gmf_payment_orders
  ADD CONSTRAINT gmf_payment_orders_amount_minor_check
  CHECK (amount_minor IN (50000, 80000, 100000, 250000, 500000));
ALTER TABLE public.gmf_payment_orders
  ADD CONSTRAINT gmf_payment_orders_gst_sum_check
  CHECK (base_minor + gst_minor = amount_minor AND base_minor >= 0 AND gst_minor >= 0);

-- Update registration safety trigger to keep fixed pass amounts and enforce activation gates
CREATE OR REPLACE FUNCTION public.gmf_registration_safety()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE a public.gmf_activation;
BEGIN
  SELECT * INTO a FROM public.gmf_activation WHERE id = true;
  IF NEW.pass_code = 'visitor' THEN NEW.amount_minor = 50000;
  ELSIF NEW.pass_code = 'silver' THEN NEW.amount_minor = 80000;
  ELSIF NEW.pass_code = 'gold' THEN NEW.amount_minor = 250000;
  ELSIF NEW.pass_code = 'platinum' THEN NEW.amount_minor = 500000;
  ELSIF NEW.pass_code = 'complimentary' THEN NEW.amount_minor = 0;
  ELSIF NEW.category IN ('professional', 'association') THEN NEW.amount_minor = 100000;
  ELSE NEW.amount_minor = 0;
  END IF;

  IF TG_OP = 'INSERT' AND NEW.category = 'exhibitor' THEN
    IF NOT a.exhibitor_portal_enabled THEN RAISE EXCEPTION 'Exhibitor portal is not active'; END IF;
  ELSIF TG_OP = 'INSERT' AND NEW.category <> 'guest' THEN
    IF NOT a.registration_enabled THEN RAISE EXCEPTION 'Registration Opening Soon'; END IF;
    IF NEW.category IN ('student', 'research') AND NOT a.complimentary_enabled THEN
      RAISE EXCEPTION 'Complimentary Registration Opening Soon';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.gmf_test_users WHERE user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Only authorized test users may register';
    END IF;
  END IF;

  IF 'vip' = ANY(NEW.entitlements) AND NOT EXISTS (
    SELECT 1 FROM public.gmf_vip_grants WHERE registration_id = NEW.id AND revoked_at IS NULL
  ) THEN
    NEW.entitlements = array_remove(NEW.entitlements, 'vip');
  END IF;

  IF NEW.status = 'confirmed' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'confirmed') THEN
    IF NOT a.ticketing_enabled THEN RAISE EXCEPTION 'Ticket issuance is disabled'; END IF;
    IF NEW.amount_minor > 0 AND NEW.payment_status <> 'verified' THEN
      RAISE EXCEPTION 'Verified payment is required';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 7. Exhibition Packages, Booths & Booking Applications
CREATE TABLE IF NOT EXISTS public.gmf_exhibition_packages (
  code text PRIMARY KEY CHECK (code IN ('associate', 'silver', 'gold', 'platinum')),
  name text NOT NULL,
  dimensions text NOT NULL,
  price_minor integer NOT NULL CHECK (price_minor >= 0),
  allocated_count integer NOT NULL CHECK (allocated_count >= 0 AND allocated_count <= 50),
  description text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_exhibition_packages TO service_role;
ALTER TABLE public.gmf_exhibition_packages ENABLE ROW LEVEL SECURITY;

INSERT INTO public.gmf_exhibition_packages (code, name, dimensions, price_minor, allocated_count, description, active, sort_order)
VALUES
  ('associate', 'Associate Booth', '2 × 2 m', 7500000, 10, 'Proposed 2 × 2 m exhibition booth.', true, 1),
  ('silver', 'Silver Booth', '3 × 3 m', 15000000, 28, 'Proposed 3 × 3 m exhibition booth.', true, 2),
  ('gold', 'Gold Booth', '4 × 3 m', 25000000, 4, 'Proposed 4 × 3 m exhibition booth.', true, 3),
  ('platinum', 'Platinum Booth', '6 × 3 m', 40000000, 0, 'Proposed 6 × 3 m flagship exhibition booth.', true, 4)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.gmf_exhibition_booths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booth_code text NOT NULL UNIQUE,
  package_code text NOT NULL REFERENCES public.gmf_exhibition_packages(code),
  dimensions text NOT NULL,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'booked', 'held')),
  exhibitor_id uuid REFERENCES public.gmf_exhibitors(id),
  assigned_company text NOT NULL DEFAULT '',
  floor_plan_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_exhibition_booths TO service_role;
ALTER TABLE public.gmf_exhibition_booths ENABLE ROW LEVEL SECURITY;

-- Seed the 42 detailed proposed booths (10 Associate + 28 Silver + 4 Gold; 8 remain unallocated)
INSERT INTO public.gmf_exhibition_booths (booth_code, package_code, dimensions)
SELECT 'AS-' || lpad(n::text, 2, '0'), 'associate', '2 × 2 m' FROM generate_series(1, 10) AS n
ON CONFLICT (booth_code) DO NOTHING;
INSERT INTO public.gmf_exhibition_booths (booth_code, package_code, dimensions)
SELECT 'SL-' || lpad(n::text, 2, '0'), 'silver', '3 × 3 m' FROM generate_series(1, 28) AS n
ON CONFLICT (booth_code) DO NOTHING;
INSERT INTO public.gmf_exhibition_booths (booth_code, package_code, dimensions)
SELECT 'GD-' || lpad(n::text, 2, '0'), 'gold', '4 × 3 m' FROM generate_series(1, 4) AS n
ON CONFLICT (booth_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.gmf_exhibition_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE DEFAULT ('GMF-EX-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  company_name text NOT NULL CHECK (char_length(company_name) BETWEEN 2 AND 160),
  contact_name text NOT NULL CHECK (char_length(contact_name) BETWEEN 2 AND 100),
  email text NOT NULL CHECK (email = lower(email)),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 5 AND 40),
  country text NOT NULL CHECK (char_length(country) BETWEEN 2 AND 80),
  website text NOT NULL DEFAULT '',
  package_code text NOT NULL REFERENCES public.gmf_exhibition_packages(code),
  booth_count integer NOT NULL DEFAULT 1 CHECK (booth_count BETWEEN 1 AND 10),
  company_profile text NOT NULL DEFAULT '',
  requirements text NOT NULL DEFAULT '',
  assigned_booth_id uuid UNIQUE REFERENCES public.gmf_exhibition_booths(id),
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'rejected', 'cancelled')),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'pending', 'verified')),
  amount_minor integer NOT NULL DEFAULT 0,
  consent boolean NOT NULL CHECK (consent),
  admin_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_exhibition_applications TO service_role;
ALTER TABLE public.gmf_exhibition_applications ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.gmf_approve_exhibition_application(
  p_admin uuid,
  p_application_id uuid,
  p_booth_id uuid,
  p_status text,
  p_payment_status text,
  p_note text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  app public.gmf_exhibition_applications;
  booth public.gmf_exhibition_booths;
BEGIN
  IF NOT public.has_staff_role(p_admin, ARRAY['super_admin', 'event_admin', 'exhibition_manager']) THEN
    RAISE EXCEPTION 'Exhibition administrator access required';
  END IF;

  SELECT * INTO app FROM public.gmf_exhibition_applications WHERE id = p_application_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Exhibition application not found'; END IF;

  IF p_status = 'approved' THEN
    IF p_booth_id IS NULL THEN RAISE EXCEPTION 'Select an available booth before approval'; END IF;
    SELECT * INTO booth FROM public.gmf_exhibition_booths WHERE id = p_booth_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Booth not found'; END IF;
    IF booth.status <> 'available' AND booth.id IS DISTINCT FROM app.assigned_booth_id THEN
      RAISE EXCEPTION 'This booth is already allocated';
    END IF;
    IF app.assigned_booth_id IS NOT NULL AND app.assigned_booth_id IS DISTINCT FROM p_booth_id THEN
      UPDATE public.gmf_exhibition_booths
      SET status = 'available', assigned_company = '', updated_at = now()
      WHERE id = app.assigned_booth_id;
    END IF;
    UPDATE public.gmf_exhibition_booths
    SET status = CASE WHEN p_payment_status = 'verified' THEN 'booked' ELSE 'reserved' END,
        assigned_company = app.company_name,
        updated_at = now()
    WHERE id = p_booth_id;
  ELSIF p_status IN ('rejected', 'cancelled') AND app.assigned_booth_id IS NOT NULL THEN
    UPDATE public.gmf_exhibition_booths
    SET status = 'available', assigned_company = '', updated_at = now()
    WHERE id = app.assigned_booth_id;
    p_booth_id := NULL;
  END IF;

  UPDATE public.gmf_exhibition_applications
  SET status = p_status,
      payment_status = p_payment_status,
      assigned_booth_id = CASE WHEN p_status IN ('rejected', 'cancelled') THEN NULL ELSE p_booth_id END,
      admin_note = p_note,
      updated_at = now()
  WHERE id = p_application_id;
END;
$$;
REVOKE ALL ON FUNCTION public.gmf_approve_exhibition_application(uuid, uuid, uuid, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gmf_approve_exhibition_application(uuid, uuid, uuid, text, text, text) TO service_role;

-- 8. Sponsorship Tiers & Extended Enquiry Fields
CREATE TABLE IF NOT EXISTS public.gmf_sponsorship_tiers (
  code text PRIMARY KEY CHECK (code IN ('platinum', 'gold', 'silver', 'associate')),
  name text NOT NULL,
  price_minor integer NOT NULL CHECK (price_minor >= 0),
  benefits text[] NOT NULL DEFAULT '{}',
  brochure_url text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_sponsorship_tiers TO service_role;
ALTER TABLE public.gmf_sponsorship_tiers ENABLE ROW LEVEL SECURITY;

INSERT INTO public.gmf_sponsorship_tiers (code, name, price_minor, benefits, sort_order)
VALUES
  ('platinum', 'Platinum Sponsor', 100000000, ARRAY[]::text[], 1),
  ('gold', 'Gold Sponsor', 70000000, ARRAY[]::text[], 2),
  ('silver', 'Silver Sponsor', 50000000, ARRAY[]::text[], 3),
  ('associate', 'Associate Sponsor', 20000000, ARRAY[]::text[], 4)
ON CONFLICT (code) DO NOTHING;

ALTER TABLE public.gmf_sponsorship_enquiries
  ADD COLUMN IF NOT EXISTS interested_tier text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS amount_minor integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS confirmed_logo_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS public_approved boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS admin_note text NOT NULL DEFAULT '';

-- 9. Call for Abstracts & Reviewer Workflow
CREATE TABLE IF NOT EXISTS public.gmf_abstracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_ref text NOT NULL UNIQUE DEFAULT ('GMF-ABS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  user_id uuid,
  title text NOT NULL CHECK (char_length(title) BETWEEN 5 AND 300),
  author_name text NOT NULL CHECK (char_length(author_name) BETWEEN 2 AND 120),
  co_authors text NOT NULL DEFAULT '',
  email text NOT NULL CHECK (email = lower(email)),
  institution text NOT NULL CHECK (char_length(institution) BETWEEN 2 AND 180),
  country text NOT NULL CHECK (char_length(country) BETWEEN 2 AND 80),
  category text NOT NULL,
  abstract_text text NOT NULL CHECK (char_length(abstract_text) BETWEEN 50 AND 6000),
  keywords text[] NOT NULL DEFAULT '{}',
  pdf_filename text NOT NULL DEFAULT '',
  pdf_storage_path text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('submitted', 'under_review', 'revision_requested', 'accepted', 'rejected')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_abstracts TO service_role;
ALTER TABLE public.gmf_abstracts ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.gmf_abstract_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  abstract_id uuid NOT NULL REFERENCES public.gmf_abstracts(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL,
  recommendation text NOT NULL DEFAULT 'pending' CHECK (
    recommendation IN ('pending', 'accept', 'minor_revision', 'major_revision', 'reject')
  ),
  comments text NOT NULL DEFAULT '',
  assigned_by uuid NOT NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (abstract_id, reviewer_id)
);
GRANT ALL ON public.gmf_abstract_reviews TO service_role;
ALTER TABLE public.gmf_abstract_reviews ENABLE ROW LEVEL SECURITY;

-- 10. Configurable Meeting Slots for B2B & Scientific Networking
CREATE TABLE IF NOT EXISTS public.gmf_meeting_slots (
  slot_code text PRIMARY KEY,
  day integer NOT NULL CHECK (day IN (1, 2)),
  label text NOT NULL,
  location text NOT NULL DEFAULT 'B2B & Scientific Networking Centre',
  capacity_tables integer NOT NULL DEFAULT 20 CHECK (capacity_tables BETWEEN 1 AND 50),
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_meeting_slots TO service_role;
ALTER TABLE public.gmf_meeting_slots ENABLE ROW LEVEL SECURITY;

-- 11. Email Templates & Extended Notification Queue
CREATE TABLE IF NOT EXISTS public.gmf_email_templates (
  template_key text PRIMARY KEY,
  subject text NOT NULL,
  body_template text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_email_templates TO service_role;
ALTER TABLE public.gmf_email_templates ENABLE ROW LEVEL SECURITY;

INSERT INTO public.gmf_email_templates (template_key, subject, body_template)
VALUES
  ('registration_ack', 'GMF India 2027 — Registration Received ({{reference}})', 'Dear {{name}}, your registration application ({{reference}}) has been received.'),
  ('payment_confirmed', 'GMF India 2027 — Payment Verified ({{reference}})', 'Dear {{name}}, payment for registration {{reference}} has been verified.'),
  ('ticket_delivery', 'GMF India 2027 — Digital Ticket ({{ticket_ref}})', 'Dear {{name}}, your digital event credential is {{ticket_ref}} for 15-16 February 2027 in Bengaluru.'),
  ('exhibition_ack', 'GMF India 2027 — Exhibition Application ({{reference}})', 'Dear {{name}}, your exhibition booth application ({{reference}}) has been logged for review.'),
  ('sponsorship_ack', 'GMF India 2027 — Sponsorship Enquiry ({{reference}})', 'Dear {{name}}, thank you for your sponsorship enquiry ({{reference}}).'),
  ('abstract_ack', 'GMF India 2027 — Abstract Submission ({{reference}})', 'Dear {{name}}, your abstract submission ({{reference}}) has been received.'),
  ('abstract_decision', 'GMF India 2027 — Abstract Review Update ({{reference}})', 'Dear {{name}}, your abstract ({{reference}}) status is now: {{status}}.'),
  ('b2b_request', 'GMF India 2027 — New B2B Meeting Request', 'You have received a new Business Connect meeting request.'),
  ('b2b_confirmed', 'GMF India 2027 — B2B Meeting Confirmed ({{slot}})', 'Your meeting is confirmed for {{slot}} at table {{table}}.'),
  ('event_reminder', 'GMF India 2027 — Event Reminder', 'Global Microgravity Forum India 2027 takes place 15-16 February 2027 in Bengaluru.')
ON CONFLICT (template_key) DO NOTHING;

ALTER TABLE public.gmf_notifications DROP CONSTRAINT IF EXISTS gmf_notifications_registration_id_kind_key;
ALTER TABLE public.gmf_notifications
  ALTER COLUMN registration_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS recipient_email text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS template_key text NOT NULL DEFAULT 'confirmation',
  ADD COLUMN IF NOT EXISTS reference_id text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS subject text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS body text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS dedupe_key text UNIQUE;

-- 12. Internal Planning & Food-Truck Vendor Management (Admin-only)
CREATE TABLE IF NOT EXISTS public.gmf_planning_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workstream text NOT NULL CHECK (
    workstream IN (
      'objectives_targets', 'committee', 'venue', 'partners', 'mou_nda',
      'sponsors', 'speakers', 'logistics', 'accommodation', 'catering',
      'volunteers', 'security', 'hospitality', 'transportation',
      'production_branding', 'food_trucks', 'launch_party'
    )
  ),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 200),
  description text NOT NULL DEFAULT '',
  assignee text NOT NULL DEFAULT '',
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  deadline date,
  status text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'blocked', 'done')),
  notes text NOT NULL DEFAULT '',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_planning_tasks TO service_role;
ALTER TABLE public.gmf_planning_tasks ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.gmf_food_vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_name text NOT NULL CHECK (char_length(vendor_name) BETWEEN 2 AND 160),
  cuisine text NOT NULL DEFAULT '',
  contact_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  stall_fee_minor integer NOT NULL DEFAULT 0 CHECK (stall_fee_minor >= 0),
  status text NOT NULL DEFAULT 'prospective' CHECK (status IN ('prospective', 'approved', 'contracted', 'declined')),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_food_vendors TO service_role;
ALTER TABLE public.gmf_food_vendors ENABLE ROW LEVEL SECURITY;

-- 13. Financial Planning & Records (Admin-only; Projections separate from actual collected revenue)
CREATE TABLE IF NOT EXISTS public.gmf_financial_budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('revenue_projection', 'launch_party_budget', 'operating_budget')),
  category text NOT NULL,
  label text NOT NULL,
  projected_minor bigint NOT NULL CHECK (projected_minor >= 0),
  notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, category)
);
GRANT ALL ON public.gmf_financial_budgets TO service_role;
ALTER TABLE public.gmf_financial_budgets ENABLE ROW LEVEL SECURITY;

INSERT INTO public.gmf_financial_budgets (kind, category, label, projected_minor, notes)
VALUES
  ('revenue_projection', 'delegate_tickets', 'Delegate Tickets (Projected)', 215000000, 'Projected ₹21,50,000'),
  ('revenue_projection', 'exhibition_stalls', 'Exhibition Stalls (Projected)', 595000000, 'Projected ₹59,50,000'),
  ('revenue_projection', 'sponsorships', 'Sponsorships (Projected)', 380000000, 'Projected ₹38,00,000'),
  ('revenue_projection', 'food_stalls', 'Food Stalls (Projected)', 100000000, 'Projected ₹10,00,000'),
  ('launch_party_budget', 'food', 'Launch Party — Food', 12000000, 'Proposed ₹1,20,000'),
  ('launch_party_budget', 'venue', 'Launch Party — Venue', 70000000, 'Proposed ₹7,00,000'),
  ('launch_party_budget', 'alcohol', 'Launch Party — Alcohol', 15000000, 'Proposed ₹1,50,000'),
  ('launch_party_budget', 'dj_band', 'Launch Party — DJ and Band', 10000000, 'Proposed ₹1,00,000'),
  ('launch_party_budget', 'bartender', 'Launch Party — Bartender', 2000000, 'Proposed ₹20,000'),
  ('launch_party_budget', 'shuttle_bus', 'Launch Party — Shuttle Bus', 5000000, 'Proposed ₹50,000'),
  ('launch_party_budget', 'branding', 'Launch Party — Branding', 30000000, 'Proposed ₹3,00,000')
ON CONFLICT (kind, category) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.gmf_financial_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  record_type text NOT NULL CHECK (record_type IN ('expense', 'manual_revenue')),
  category text NOT NULL,
  description text NOT NULL CHECK (char_length(description) BETWEEN 2 AND 300),
  amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'approved', 'paid', 'received')),
  reference text NOT NULL DEFAULT '',
  occurred_on date NOT NULL DEFAULT CURRENT_DATE,
  recorded_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_financial_records TO service_role;
ALTER TABLE public.gmf_financial_records ENABLE ROW LEVEL SECURITY;

-- 14. Centralized Admin Audit Log
CREATE TABLE IF NOT EXISTS public.gmf_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL,
  actor_role text NOT NULL DEFAULT 'admin',
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL DEFAULT '',
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.gmf_audit_logs TO service_role;
ALTER TABLE public.gmf_audit_logs ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS gmf_audit_logs_created_idx ON public.gmf_audit_logs (created_at DESC);
