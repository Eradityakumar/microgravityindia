CREATE TABLE public.bc_eligible (
  email text PRIMARY KEY,
  ticket_ref text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.bc_eligible TO service_role;
ALTER TABLE public.bc_eligible ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.bc_profiles (
  user_id uuid PRIMARY KEY,
  display_name text NOT NULL,
  organization text NOT NULL,
  job_title text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  sectors text[] NOT NULL DEFAULT '{}',
  interests text[] NOT NULL DEFAULT '{}',
  availability text[] NOT NULL DEFAULT '{}',
  invitation_only boolean NOT NULL DEFAULT false,
  review_status text NOT NULL DEFAULT 'approved' CHECK (review_status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.bc_profiles TO service_role;
ALTER TABLE public.bc_profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.bc_meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester uuid NOT NULL,
  recipient uuid NOT NULL,
  message text NOT NULL DEFAULT '',
  confidential boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','cancelled')),
  slot text,
  table_no int,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (requester <> recipient)
);
CREATE UNIQUE INDEX bc_meetings_slot_table ON public.bc_meetings(slot, table_no) WHERE status = 'accepted';
GRANT ALL ON public.bc_meetings TO service_role;
ALTER TABLE public.bc_meetings ENABLE ROW LEVEL SECURITY;