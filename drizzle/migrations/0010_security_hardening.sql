-- Security & concurrency hardening:
-- 1. Index sponsorship enquiries by (email, created_at) for rate-limiting checks.
-- 2. Prevent concurrent Business Connect accept/reschedule double-booking of the same participant in one slot.

CREATE INDEX IF NOT EXISTS gmf_sponsorship_email_created
  ON public.gmf_sponsorship_enquiries (lower(email), created_at);

CREATE OR REPLACE FUNCTION public.gmf_bc_prevent_double_booking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'accepted' AND NEW.slot IS NOT NULL THEN
    -- Serialize concurrent accept/reschedule decisions for the same time slot.
    PERFORM pg_advisory_xact_lock(hashtext('bc_slot:' || NEW.slot));

    IF EXISTS (
      SELECT 1
      FROM public.bc_meetings
      WHERE status = 'accepted'
        AND slot = NEW.slot
        AND id <> NEW.id
        AND (
          requester IN (NEW.requester, NEW.recipient)
          OR recipient IN (NEW.requester, NEW.recipient)
        )
    ) THEN
      RAISE EXCEPTION 'Participant already has a confirmed meeting in this slot';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.gmf_bc_prevent_double_booking() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS bc_prevent_double_booking ON public.bc_meetings;
CREATE TRIGGER bc_prevent_double_booking
  BEFORE INSERT OR UPDATE OF status, slot, table_no
  ON public.bc_meetings
  FOR EACH ROW
  EXECUTE FUNCTION public.gmf_bc_prevent_double_booking();
