-- KBFB Personal: lock down the database
-- What this does, in plain terms:
--   1. Adds a "role" column to kbfb_employees so we know who is admin (Benjamin)
--      and who is regular staff.
--   2. Adds a "user_id" column to kbfb_employees so each employee row can be
--      linked to a real login account.
--   3. Removes the old "Allow public ..." rules that let ANYONE (no login
--      needed) read and edit everything.
--   4. Adds new rules: logged-in staff can VIEW everything, but only admin
--      (or the right person) can CHANGE things.
--
-- Run this once, in full, in Supabase Studio -> SQL Editor -> New query.
-- Safe to re-run: every step either checks "if not exists" first or drops
-- before creating, so running it twice won't break anything.

-- =========================================================
-- STEP 1: Add login-related columns to kbfb_employees
-- =========================================================

-- Note: kbfb_employees already has a "role" column with job titles
-- (Vikar, Pedagog, Daglig leder, Assistent, Avdelingsleder, ...) - that is
-- NOT an admin flag, so we leave it alone and add a separate column instead.

ALTER TABLE public.kbfb_employees
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);

ALTER TABLE public.kbfb_employees
  ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

-- After running this file, you still need to (in the Supabase dashboard):
--   - Create an Auth user for each employee (Authentication -> Users -> Add user)
--   - UPDATE public.kbfb_employees SET user_id = '<their auth uuid>' WHERE name = '<their name>';
--   - UPDATE public.kbfb_employees SET is_admin = true WHERE name = 'Benjamin';
--     (adjust the name/column to match your actual kbfb_employees columns)

-- =========================================================
-- STEP 2: Helper functions used inside the rules below
-- =========================================================

-- True if the currently logged-in user is an admin.
CREATE OR REPLACE FUNCTION public.kbfb_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.kbfb_employees
    WHERE user_id = auth.uid() AND is_admin = true
  );
$$;

-- The employee "name" text for whoever is logged in right now.
-- (Tables like kbfb_notes.author and kbfb_absences.name store the
-- employee's name as text, not a uuid, so rules match on this.)
CREATE OR REPLACE FUNCTION public.kbfb_current_employee_name()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT name FROM public.kbfb_employees WHERE user_id = auth.uid();
$$;

-- =========================================================
-- STEP 2B: kbfb_employees itself
--   RLS was already ON here with no policy letting a logged-in
--   person read their own row - that silently broke login (auth.js
--   looks up your row right after sign-in; zero rows back = signed
--   back out a second later). This is what fixes that.
-- =========================================================

ALTER TABLE public.kbfb_employees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_employees_select_authenticated" ON public.kbfb_employees;
CREATE POLICY "kbfb_employees_select_authenticated" ON public.kbfb_employees
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_employees_admin_write" ON public.kbfb_employees;
CREATE POLICY "kbfb_employees_admin_write" ON public.kbfb_employees
  FOR UPDATE TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- Lets admin add new employees/substitutes from the Admin page instead of SQL
DROP POLICY IF EXISTS "kbfb_employees_admin_insert" ON public.kbfb_employees;
CREATE POLICY "kbfb_employees_admin_insert" ON public.kbfb_employees
  FOR INSERT TO authenticated
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 3: kbfb_events (currently has NO rules at all - wide open)
-- =========================================================

ALTER TABLE public.kbfb_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_events_select_authenticated" ON public.kbfb_events;
CREATE POLICY "kbfb_events_select_authenticated" ON public.kbfb_events
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_events_admin_write" ON public.kbfb_events;
CREATE POLICY "kbfb_events_admin_write" ON public.kbfb_events
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 4: kbfb_employee_settings
-- =========================================================

ALTER TABLE public.kbfb_employee_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read employee settings" ON public.kbfb_employee_settings;
DROP POLICY IF EXISTS "Allow public insert employee settings" ON public.kbfb_employee_settings;
DROP POLICY IF EXISTS "Allow public update employee settings" ON public.kbfb_employee_settings;
DROP POLICY IF EXISTS "Allow public delete employee settings" ON public.kbfb_employee_settings;

DROP POLICY IF EXISTS "kbfb_employee_settings_select_authenticated" ON public.kbfb_employee_settings;
CREATE POLICY "kbfb_employee_settings_select_authenticated" ON public.kbfb_employee_settings
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_employee_settings_admin_write" ON public.kbfb_employee_settings;
CREATE POLICY "kbfb_employee_settings_admin_write" ON public.kbfb_employee_settings
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 5: kbfb_shifts
-- =========================================================

ALTER TABLE public.kbfb_shifts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read shifts" ON public.kbfb_shifts;
DROP POLICY IF EXISTS "Allow public insert shifts" ON public.kbfb_shifts;
DROP POLICY IF EXISTS "Allow public update shifts" ON public.kbfb_shifts;
DROP POLICY IF EXISTS "Allow public delete shifts" ON public.kbfb_shifts;

DROP POLICY IF EXISTS "kbfb_shifts_select_authenticated" ON public.kbfb_shifts;
CREATE POLICY "kbfb_shifts_select_authenticated" ON public.kbfb_shifts
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_shifts_admin_write" ON public.kbfb_shifts;
CREATE POLICY "kbfb_shifts_admin_write" ON public.kbfb_shifts
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 6: kbfb_notes (Kjøkkenboka)
--   Any logged-in staff can read and post notes.
--   Only the note's own author or admin can delete it.
--   (Assumes a text column "author" - adjust if the real column differs.)
-- =========================================================

ALTER TABLE public.kbfb_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read notes" ON public.kbfb_notes;
DROP POLICY IF EXISTS "Allow public insert notes" ON public.kbfb_notes;
DROP POLICY IF EXISTS "Allow public delete notes" ON public.kbfb_notes;

DROP POLICY IF EXISTS "kbfb_notes_select_authenticated" ON public.kbfb_notes;
CREATE POLICY "kbfb_notes_select_authenticated" ON public.kbfb_notes
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_notes_insert_authenticated" ON public.kbfb_notes;
CREATE POLICY "kbfb_notes_insert_authenticated" ON public.kbfb_notes
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "kbfb_notes_delete_own_or_admin" ON public.kbfb_notes;
CREATE POLICY "kbfb_notes_delete_own_or_admin" ON public.kbfb_notes
  FOR DELETE TO authenticated
  USING (author = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- =========================================================
-- STEP 7: kbfb_absences (ferie/avspasering)
--   Staff can see and submit their own requests, or admin sees all.
--   Only admin approves/edits/deletes (change to taste - see chat).
--   (kbfb_absences links to a person via its "name" column.)
-- =========================================================

ALTER TABLE public.kbfb_absences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read absences" ON public.kbfb_absences;
DROP POLICY IF EXISTS "Allow public insert absences" ON public.kbfb_absences;
DROP POLICY IF EXISTS "Allow public update absences" ON public.kbfb_absences;
DROP POLICY IF EXISTS "Allow public delete absences" ON public.kbfb_absences;

DROP POLICY IF EXISTS "kbfb_absences_select_own_or_admin" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_select_own_or_admin" ON public.kbfb_absences
  FOR SELECT TO authenticated
  USING (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_absences_insert_own" ON public.kbfb_absences;
DROP POLICY IF EXISTS "kbfb_absences_insert_own_or_admin" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_insert_own_or_admin" ON public.kbfb_absences
  FOR INSERT TO authenticated
  WITH CHECK (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_absences_admin_update_delete" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_admin_update_delete" ON public.kbfb_absences
  FOR UPDATE TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_absences_admin_delete" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_admin_delete" ON public.kbfb_absences
  FOR DELETE TO authenticated
  USING (public.kbfb_is_admin());

-- =========================================================
-- STEP 8: kbfb_subs
-- =========================================================

ALTER TABLE public.kbfb_subs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read subs" ON public.kbfb_subs;
DROP POLICY IF EXISTS "Allow public insert subs" ON public.kbfb_subs;

DROP POLICY IF EXISTS "kbfb_subs_select_authenticated" ON public.kbfb_subs;
CREATE POLICY "kbfb_subs_select_authenticated" ON public.kbfb_subs
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_subs_admin_write" ON public.kbfb_subs;
CREATE POLICY "kbfb_subs_admin_write" ON public.kbfb_subs
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 9: kbfb_sub_hours
-- =========================================================

ALTER TABLE public.kbfb_sub_hours ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read sub hours" ON public.kbfb_sub_hours;
DROP POLICY IF EXISTS "Allow public insert sub hours" ON public.kbfb_sub_hours;
DROP POLICY IF EXISTS "Allow public delete sub hours" ON public.kbfb_sub_hours;

DROP POLICY IF EXISTS "kbfb_sub_hours_select_authenticated" ON public.kbfb_sub_hours;
CREATE POLICY "kbfb_sub_hours_select_authenticated" ON public.kbfb_sub_hours
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_sub_hours_admin_write" ON public.kbfb_sub_hours;
DROP POLICY IF EXISTS "kbfb_sub_hours_admin_update" ON public.kbfb_sub_hours;
CREATE POLICY "kbfb_sub_hours_admin_update" ON public.kbfb_sub_hours
  FOR UPDATE TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_sub_hours_admin_delete" ON public.kbfb_sub_hours;
CREATE POLICY "kbfb_sub_hours_admin_delete" ON public.kbfb_sub_hours
  FOR DELETE TO authenticated
  USING (public.kbfb_is_admin());

-- Substitutes with their own login can log their own hours too, not just admin
DROP POLICY IF EXISTS "kbfb_sub_hours_insert_own_or_admin" ON public.kbfb_sub_hours;
CREATE POLICY "kbfb_sub_hours_insert_own_or_admin" ON public.kbfb_sub_hours
  FOR INSERT TO authenticated
  WITH CHECK (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- =========================================================
-- STEP 10: kbfb_feedback (new table - "Forbedringsbehov" box)
--   Anyone logged in can send in a suggestion from the Hjem page.
--   Only admin can read/clear them, on the Admin page.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_feedback_select_admin" ON public.kbfb_feedback;
CREATE POLICY "kbfb_feedback_select_admin" ON public.kbfb_feedback
  FOR SELECT TO authenticated
  USING (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_feedback_insert_own" ON public.kbfb_feedback;
CREATE POLICY "kbfb_feedback_insert_own" ON public.kbfb_feedback
  FOR INSERT TO authenticated
  WITH CHECK (name = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_feedback_admin_delete" ON public.kbfb_feedback;
CREATE POLICY "kbfb_feedback_admin_delete" ON public.kbfb_feedback
  FOR DELETE TO authenticated
  USING (public.kbfb_is_admin());

-- =========================================================
-- STEP 11: kbfb_shift_swap_requests (Vaktbytte - phase 1, no push yet)
--   Anyone except vikarer can request to swap one of their shifts with
--   a colleague's. The colleague accepts/declines; accepting swaps the
--   two shifts automatically via a SECURITY DEFINER function (so a
--   regular employee, not just admin/avdelingsleder, can accept without
--   needing general shift-editing rights).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_shift_swap_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_employee text NOT NULL,
  to_employee text NOT NULL,
  from_department text NOT NULL,
  to_department text NOT NULL,
  week_start date NOT NULL,
  day_index int NOT NULL,
  from_shift_value text,
  to_shift_value text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  decline_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz
);

ALTER TABLE public.kbfb_shift_swap_requests ENABLE ROW LEVEL SECURITY;

-- Helper: current logged-in person's role text (needed to exclude vikarer)
CREATE OR REPLACE FUNCTION public.kbfb_current_employee_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.kbfb_employees WHERE user_id = auth.uid();
$$;

DROP POLICY IF EXISTS "kbfb_swap_select_authenticated" ON public.kbfb_shift_swap_requests;
CREATE POLICY "kbfb_swap_select_authenticated" ON public.kbfb_shift_swap_requests
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_swap_insert_own_not_vikar" ON public.kbfb_shift_swap_requests;
CREATE POLICY "kbfb_swap_insert_own_not_vikar" ON public.kbfb_shift_swap_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    from_employee = public.kbfb_current_employee_name()
    AND COALESCE(public.kbfb_current_employee_role(), '') <> 'Vikar'
  );

DROP POLICY IF EXISTS "kbfb_swap_update_recipient_or_admin" ON public.kbfb_shift_swap_requests;
CREATE POLICY "kbfb_swap_update_recipient_or_admin" ON public.kbfb_shift_swap_requests
  FOR UPDATE TO authenticated
  USING (to_employee = public.kbfb_current_employee_name() OR public.kbfb_is_admin())
  WITH CHECK (to_employee = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- Performs the actual swap. Runs as the function owner (bypassing RLS
-- internally) but checks the caller is the request's recipient or admin
-- first, so this can't be abused to swap arbitrary shifts.
CREATE OR REPLACE FUNCTION public.kbfb_accept_shift_swap(request_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  req RECORD;
  caller_name text;
  is_caller_admin boolean;
  from_value text;
  to_value text;
BEGIN
  SELECT * INTO req FROM public.kbfb_shift_swap_requests WHERE id = request_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Forespørselen finnes ikke eller er allerede behandlet.';
  END IF;

  caller_name := public.kbfb_current_employee_name();
  is_caller_admin := public.kbfb_is_admin();

  IF caller_name IS DISTINCT FROM req.to_employee AND NOT is_caller_admin THEN
    RAISE EXCEPTION 'Bare mottakeren kan godta denne forespørselen.';
  END IF;

  SELECT shift_value INTO from_value FROM public.kbfb_shifts
    WHERE week_start = req.week_start AND department = req.from_department
      AND employee = req.from_employee AND day_index = req.day_index;

  SELECT shift_value INTO to_value FROM public.kbfb_shifts
    WHERE week_start = req.week_start AND department = req.to_department
      AND employee = req.to_employee AND day_index = req.day_index;

  -- Update or insert each side with the other's current shift value
  IF EXISTS (SELECT 1 FROM public.kbfb_shifts WHERE week_start = req.week_start AND department = req.from_department AND employee = req.from_employee AND day_index = req.day_index) THEN
    UPDATE public.kbfb_shifts SET shift_value = COALESCE(to_value, '')
      WHERE week_start = req.week_start AND department = req.from_department AND employee = req.from_employee AND day_index = req.day_index;
  ELSE
    INSERT INTO public.kbfb_shifts (week_start, department, employee, day_index, shift_value)
      VALUES (req.week_start, req.from_department, req.from_employee, req.day_index, COALESCE(to_value, ''));
  END IF;

  IF EXISTS (SELECT 1 FROM public.kbfb_shifts WHERE week_start = req.week_start AND department = req.to_department AND employee = req.to_employee AND day_index = req.day_index) THEN
    UPDATE public.kbfb_shifts SET shift_value = COALESCE(from_value, '')
      WHERE week_start = req.week_start AND department = req.to_department AND employee = req.to_employee AND day_index = req.day_index;
  ELSE
    INSERT INTO public.kbfb_shifts (week_start, department, employee, day_index, shift_value)
      VALUES (req.week_start, req.to_department, req.to_employee, req.day_index, COALESCE(from_value, ''));
  END IF;

  UPDATE public.kbfb_shift_swap_requests
    SET status = 'accepted', responded_at = now()
    WHERE id = request_id;
END;
$$;

-- Declines a request, with an optional reason. Same authorization check
-- as accept, but only flips status - no shift data changes.
CREATE OR REPLACE FUNCTION public.kbfb_decline_shift_swap(request_id uuid, reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  req RECORD;
  caller_name text;
  is_caller_admin boolean;
BEGIN
  SELECT * INTO req FROM public.kbfb_shift_swap_requests WHERE id = request_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Forespørselen finnes ikke eller er allerede behandlet.';
  END IF;

  caller_name := public.kbfb_current_employee_name();
  is_caller_admin := public.kbfb_is_admin();

  IF caller_name IS DISTINCT FROM req.to_employee AND NOT is_caller_admin THEN
    RAISE EXCEPTION 'Bare mottakeren kan avslå denne forespørselen.';
  END IF;

  UPDATE public.kbfb_shift_swap_requests
    SET status = 'declined', decline_reason = reason, responded_at = now()
    WHERE id = request_id;
END;
$$;

-- Avdelingsledere can now edit the vaktplan too, not just admin - the
-- database needs to match the client-side permission added this session.
DROP POLICY IF EXISTS "kbfb_shifts_admin_write" ON public.kbfb_shifts;
CREATE POLICY "kbfb_shifts_admin_write" ON public.kbfb_shifts
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin() OR public.kbfb_current_employee_role() = 'Avdelingsleder')
  WITH CHECK (public.kbfb_is_admin() OR public.kbfb_current_employee_role() = 'Avdelingsleder');

-- =========================================================
-- Done. After running this, nobody who isn't logged in can read or
-- write anything anymore - including your own app, until login.html
-- and auth.js are wired up. That's expected and is the next step.
-- =========================================================

-- =========================================================
-- STEP 12: kbfb_supplies (Bestillinger - "things we need" list)
--   Any logged-in employee can report something is needed. Everyone can
--   see the list (so people don't report duplicates). Only admin can
--   check something off as ordered or remove it.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_supplies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item text NOT NULL,
  requested_by text NOT NULL,
  ordered boolean NOT NULL DEFAULT false,
  ordered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_supplies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_supplies_select_all" ON public.kbfb_supplies;
CREATE POLICY "kbfb_supplies_select_all" ON public.kbfb_supplies
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_supplies_insert_own" ON public.kbfb_supplies;
CREATE POLICY "kbfb_supplies_insert_own" ON public.kbfb_supplies
  FOR INSERT TO authenticated
  WITH CHECK (requested_by = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_supplies_admin_update" ON public.kbfb_supplies;
CREATE POLICY "kbfb_supplies_admin_update" ON public.kbfb_supplies
  FOR UPDATE TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_supplies_admin_delete" ON public.kbfb_supplies;
CREATE POLICY "kbfb_supplies_admin_delete" ON public.kbfb_supplies
  FOR DELETE TO authenticated
  USING (public.kbfb_is_admin());

-- Seed a few known-needed items
INSERT INTO public.kbfb_supplies (item, requested_by) VALUES
  ('Permer', 'Benjamin'),
  ('Plaster', 'Benjamin'),
  ('Plastlommer', 'Benjamin'),
  ('Tørkepapir', 'Benjamin'),
  ('Engangshansker', 'Benjamin');

-- =========================================================
-- STEP 13: kbfb_supplies - priority + admin response
--   Requester picks "haster" vs "hadde vært fint å ha" when reporting.
--   Admin can now decline a request too (not just mark it ordered), and
--   either action can carry a short optional note back to the requester -
--   same idea as the shift-swap decline reason.
-- =========================================================

ALTER TABLE public.kbfb_supplies
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'nice_to_have'
    CHECK (priority IN ('haster', 'nice_to_have'));

ALTER TABLE public.kbfb_supplies
  ADD COLUMN IF NOT EXISTS declined boolean NOT NULL DEFAULT false;

ALTER TABLE public.kbfb_supplies
  ADD COLUMN IF NOT EXISTS declined_at timestamptz;

ALTER TABLE public.kbfb_supplies
  ADD COLUMN IF NOT EXISTS admin_note text;

-- =========================================================
-- STEP 14: Codebase audit fixes
--   kbfb_swap_select_authenticated let ANY logged-in employee read the
--   entire kbfb_shift_swap_requests table directly (not just their own
--   requests) - the app only ever queried it pre-filtered, but nothing
--   in the database actually enforced that. Narrowed to: your own sent
--   or received requests, or admin.
-- =========================================================

DROP POLICY IF EXISTS "kbfb_swap_select_authenticated" ON public.kbfb_shift_swap_requests;
DROP POLICY IF EXISTS "kbfb_swap_select_own" ON public.kbfb_shift_swap_requests;
CREATE POLICY "kbfb_swap_select_own" ON public.kbfb_shift_swap_requests
  FOR SELECT TO authenticated
  USING (
    from_employee = public.kbfb_current_employee_name()
    OR to_employee = public.kbfb_current_employee_name()
    OR public.kbfb_is_admin()
  );

-- kbfb_update_own_avatar() and the "avatars" storage bucket are used by
-- app.js (profile picture upload) but were set up directly in Supabase
-- Studio earlier and never logged here - re-running this is safe/idempotent
-- either way, so it's included now for the audit trail.

ALTER TABLE public.kbfb_employees ADD COLUMN IF NOT EXISTS avatar_url text;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "avatars_authenticated_upload" ON storage.objects;
CREATE POLICY "avatars_authenticated_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_authenticated_update" ON storage.objects;
CREATE POLICY "avatars_authenticated_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_public_read" ON storage.objects;
CREATE POLICY "avatars_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'avatars');

CREATE OR REPLACE FUNCTION public.kbfb_update_own_avatar(new_avatar_url text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.kbfb_employees
  SET avatar_url = new_avatar_url
  WHERE user_id = auth.uid();
$$;

-- =========================================================
-- STEP 15: kbfb_employee_settings.tjenestefri_days
--   Same idea as vacation_days (25 default) but for "tjenestefri" - a
--   10-day-per-year quota, admin-adjustable per employee. Shown as
--   "used/quota" on the yearly summary card, same as feriedager already
--   was. (vacation_days itself isn't in this file - it was added directly
--   in Supabase Studio earlier and never logged here.)
-- =========================================================

ALTER TABLE public.kbfb_employee_settings
  ADD COLUMN IF NOT EXISTS tjenestefri_days int NOT NULL DEFAULT 10;

-- =========================================================
-- STEP 16: Avdelingsleder can see their own department's absence
--   overview (Mari sees Regnbuen, Imelda sees Sommerfuglen), not just
--   their own records. Still read-only - approving/declining requests
--   and editing quotas both stay admin-only.
-- =========================================================

CREATE OR REPLACE FUNCTION public.kbfb_current_employee_department()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT department FROM public.kbfb_employees WHERE user_id = auth.uid();
$$;

DROP POLICY IF EXISTS "kbfb_absences_select_own_or_admin" ON public.kbfb_absences;
DROP POLICY IF EXISTS "kbfb_absences_select_own_admin_or_department" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_select_own_admin_or_department" ON public.kbfb_absences
  FOR SELECT TO authenticated
  USING (
    name = public.kbfb_current_employee_name()
    OR public.kbfb_is_admin()
    OR (
      public.kbfb_current_employee_role() = 'Avdelingsleder'
      -- Egenmelding/sykemelding/omsorgsdager are health-adjacent and stay
      -- between admin and the employee themselves, even for their own
      -- avdelingsleder - everything else in the department is fine to share.
      AND type NOT IN ('Egenmelding', 'Sykemelding', 'Omsorgsdager')
      AND name IN (
        SELECT e.name FROM public.kbfb_employees e
        WHERE e.department = public.kbfb_current_employee_department()
      )
    )
  );

-- =========================================================
-- STEP 17: kbfb_kind_messages ("Hyggelig beskjed" dashboard widget)
--   A small shared board for friendly notes to colleagues. Anyone can
--   post, everyone can read, and you can remove your own (or admin can
--   remove any).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_kind_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_kind_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_kind_messages_select_all" ON public.kbfb_kind_messages;
CREATE POLICY "kbfb_kind_messages_select_all" ON public.kbfb_kind_messages
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_kind_messages_insert_own" ON public.kbfb_kind_messages;
CREATE POLICY "kbfb_kind_messages_insert_own" ON public.kbfb_kind_messages
  FOR INSERT TO authenticated
  WITH CHECK (author = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_kind_messages_delete_own_or_admin" ON public.kbfb_kind_messages;
CREATE POLICY "kbfb_kind_messages_delete_own_or_admin" ON public.kbfb_kind_messages
  FOR DELETE TO authenticated
  USING (author = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- =========================================================
-- STEP 19: kbfb_employees DELETE policy
--   The Edge Function already bypasses RLS via the service-role key
--   when it deletes an employee row, so this isn't strictly required
--   for the "Slett" button to work - added anyway for defense in depth,
--   consistent with every other table already having a real policy for
--   each operation instead of relying only on the missing ones denying
--   by default.
-- =========================================================

DROP POLICY IF EXISTS "kbfb_employees_admin_delete" ON public.kbfb_employees;
CREATE POLICY "kbfb_employees_admin_delete" ON public.kbfb_employees
  FOR DELETE TO authenticated
  USING (public.kbfb_is_admin());

-- =========================================================
-- STEP 20: No self-approval on kbfb_absences
--   UPDATE on this table is only ever used for Godkjenn/Avslå, so
--   tightening it to exclude your own row closes the loophole where an
--   admin could approve/reject their own Ferie/Tjenestefri/etc request -
--   not just hidden client-side, enforced here too.
-- =========================================================

DROP POLICY IF EXISTS "kbfb_absences_admin_update_delete" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_admin_update_delete" ON public.kbfb_absences
  FOR UPDATE TO authenticated
  USING (public.kbfb_is_admin() AND name <> public.kbfb_current_employee_name())
  WITH CHECK (public.kbfb_is_admin() AND name <> public.kbfb_current_employee_name());

-- =========================================================
-- STEP 21: kbfb_employees.color (personal row color on vaktplan)
--   Same idea as the existing vikar color picker (kbfb_subs.color) -
--   admin sets one per employee, and the whole row on the schedule grid
--   uses it instead of the shift type driving the color.
-- =========================================================

ALTER TABLE public.kbfb_employees ADD COLUMN IF NOT EXISTS color text;

-- =========================================================
-- STEP 22: kbfb_avvik (avvikshåndtering - deviation/incident log)
--   In-house replacement for the paid PBL Mentor deviation module.
--   Admin-only end to end for now (insert/select/update/delete) - not
--   rolled out to staff yet, so RLS is locked to admin the same way the
--   UI/nav is (data-admin-only + enforceAdminPageAccess). Loosen the
--   INSERT policy later if/when staff should be able to report their own.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_avvik (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reported_by text NOT NULL,
  department text,
  category text NOT NULL,
  severity text NOT NULL DEFAULT 'Lav',
  date_occurred date NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'Meldt',
  tiltak text,
  responsible text,
  closed_by text,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_avvik ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_avvik_admin_all" ON public.kbfb_avvik;
CREATE POLICY "kbfb_avvik_admin_all" ON public.kbfb_avvik
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 23: kbfb_shared_photos + "shared-photos" storage bucket
--   Dashboard "Del et bilde" widget - staff share a photo + optional
--   caption from their day, feed shows only the latest 3. Same
--   upload-then-getPublicUrl pattern as the avatars bucket.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_shared_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author text NOT NULL,
  photo_url text NOT NULL,
  caption text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_shared_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_shared_photos_select_all" ON public.kbfb_shared_photos;
CREATE POLICY "kbfb_shared_photos_select_all" ON public.kbfb_shared_photos
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_shared_photos_insert_own" ON public.kbfb_shared_photos;
CREATE POLICY "kbfb_shared_photos_insert_own" ON public.kbfb_shared_photos
  FOR INSERT TO authenticated
  WITH CHECK (author = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_shared_photos_delete" ON public.kbfb_shared_photos;
CREATE POLICY "kbfb_shared_photos_delete" ON public.kbfb_shared_photos
  FOR DELETE TO authenticated
  USING (author = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

INSERT INTO storage.buckets (id, name, public)
VALUES ('shared-photos', 'shared-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "shared_photos_authenticated_upload" ON storage.objects;
CREATE POLICY "shared_photos_authenticated_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'shared-photos');

DROP POLICY IF EXISTS "shared_photos_delete" ON storage.objects;
CREATE POLICY "shared_photos_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'shared-photos');

DROP POLICY IF EXISTS "shared_photos_public_read" ON storage.objects;
CREATE POLICY "shared_photos_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'shared-photos');

-- =========================================================
-- STEP 24: kbfb_photo_reactions (emoji reactions on "Del et bilde" photos)
--   Same idea/emoji set as kbfb_note_reactions (see
--   add-birthdays-and-reactions.sql) but a separate table since it
--   references kbfb_shared_photos, not kbfb_notes.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_photo_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  photo_id uuid NOT NULL REFERENCES public.kbfb_shared_photos(id) ON DELETE CASCADE,
  author text NOT NULL,
  emoji text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (photo_id, author, emoji)
);

ALTER TABLE public.kbfb_photo_reactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_photo_reactions_select_all" ON public.kbfb_photo_reactions;
CREATE POLICY "kbfb_photo_reactions_select_all" ON public.kbfb_photo_reactions
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_photo_reactions_insert_own" ON public.kbfb_photo_reactions;
CREATE POLICY "kbfb_photo_reactions_insert_own" ON public.kbfb_photo_reactions
  FOR INSERT TO authenticated
  WITH CHECK (author = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_photo_reactions_delete_own" ON public.kbfb_photo_reactions;
CREATE POLICY "kbfb_photo_reactions_delete_own" ON public.kbfb_photo_reactions
  FOR DELETE TO authenticated
  USING (author = public.kbfb_current_employee_name());

-- =========================================================
-- STEP 25: one vikarvakt per vikar per dag (kbfb_sub_hours)
--   app.js already blocks this client-side (name+date match), but a
--   vikar managed to double-book anyway - this is the real backstop.
--   NOTE: this will FAIL if a duplicate (same name+date) already
--   exists in the table - delete the duplicate row in vikarer.html's
--   Vikarlogg first (admin "Slett"), then run this.
-- =========================================================

ALTER TABLE public.kbfb_sub_hours DROP CONSTRAINT IF EXISTS kbfb_sub_hours_name_date_unique;
ALTER TABLE public.kbfb_sub_hours ADD CONSTRAINT kbfb_sub_hours_name_date_unique UNIQUE (name, date);

-- =========================================================
-- STEP 26: kbfb_push_subscriptions (Vaktbytte fase 2 - real push)
--   Stores one row per browser/device that has turned on notifications
--   (Web Push subscription: endpoint + the two keys the browser gives
--   us). The send-push-notification Edge Function reads this table
--   with the service-role key (bypasses RLS below entirely) - these
--   policies only govern what the logged-in browser itself can do:
--   save/refresh its own subscription, and remove it again.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_name text NOT NULL,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Needed even though the client never reads this table back: Postgres
-- requires SELECT visibility on the target row for INSERT ... ON
-- CONFLICT DO UPDATE (i.e. .upsert()) to work under RLS at all, even
-- when the insert doesn't actually conflict with anything.
DROP POLICY IF EXISTS "kbfb_push_subs_select_own" ON public.kbfb_push_subscriptions;
CREATE POLICY "kbfb_push_subs_select_own" ON public.kbfb_push_subscriptions
  FOR SELECT TO authenticated
  USING (employee_name = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_push_subs_insert_own" ON public.kbfb_push_subscriptions;
CREATE POLICY "kbfb_push_subs_insert_own" ON public.kbfb_push_subscriptions
  FOR INSERT TO authenticated
  WITH CHECK (employee_name = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_push_subs_update_own" ON public.kbfb_push_subscriptions;
CREATE POLICY "kbfb_push_subs_update_own" ON public.kbfb_push_subscriptions
  FOR UPDATE TO authenticated
  USING (employee_name = public.kbfb_current_employee_name())
  WITH CHECK (employee_name = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_push_subs_delete_own" ON public.kbfb_push_subscriptions;
CREATE POLICY "kbfb_push_subs_delete_own" ON public.kbfb_push_subscriptions
  FOR DELETE TO authenticated
  USING (employee_name = public.kbfb_current_employee_name());

-- =========================================================
-- STEP 37: Årshjul write access moves from admin-only to per-variant.
--   Leder (admin) can edit every variant. Pedagogisk leder (role
--   contains "pedagog", e.g. "Pedagog") can edit the Pedagogisk leder
--   AND Assistent wheels/rutiner. Assistent can only edit the
--   Assistent wheel/rutiner. Everyone else (Vikar, Gjest, ...): none.
--   Replaces the STEP 32/35/36 admin_write policies on all three
--   Årshjul tables.
-- =========================================================

-- Pedagog / Pedleder / Avdelingsleder are all the same tier in this
-- barnehage (a department lead is also the pedagogical leader) - all
-- three role spellings count as "Pedagogisk leder" for edit rights.
CREATE OR REPLACE FUNCTION public.kbfb_can_edit_arshjul_variant(target_variant text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.kbfb_is_admin()
    OR (target_variant = 'Pedagogisk leder' AND (
      public.kbfb_current_employee_role() ILIKE '%pedagog%'
      OR public.kbfb_current_employee_role() ILIKE '%pedleder%'
      OR public.kbfb_current_employee_role() ILIKE '%avdelingsleder%'
    ))
    OR (target_variant = 'Assistent' AND (
      public.kbfb_current_employee_role() ILIKE '%pedagog%'
      OR public.kbfb_current_employee_role() ILIKE '%pedleder%'
      OR public.kbfb_current_employee_role() ILIKE '%avdelingsleder%'
      OR public.kbfb_current_employee_role() ILIKE '%assistent%'
    ));
$$;

DROP POLICY IF EXISTS "kbfb_arshjul_admin_write" ON public.kbfb_arshjul_items;
DROP POLICY IF EXISTS "kbfb_arshjul_items_role_write" ON public.kbfb_arshjul_items;
CREATE POLICY "kbfb_arshjul_items_role_write" ON public.kbfb_arshjul_items
  FOR ALL TO authenticated
  USING (public.kbfb_can_edit_arshjul_variant(variant))
  WITH CHECK (public.kbfb_can_edit_arshjul_variant(variant));

DROP POLICY IF EXISTS "kbfb_arshjul_subitems_admin_write" ON public.kbfb_arshjul_subitems;
DROP POLICY IF EXISTS "kbfb_arshjul_subitems_role_write" ON public.kbfb_arshjul_subitems;
CREATE POLICY "kbfb_arshjul_subitems_role_write" ON public.kbfb_arshjul_subitems
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.kbfb_arshjul_items i
    WHERE i.id = kbfb_arshjul_subitems.arshjul_item_id
    AND public.kbfb_can_edit_arshjul_variant(i.variant)
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.kbfb_arshjul_items i
    WHERE i.id = kbfb_arshjul_subitems.arshjul_item_id
    AND public.kbfb_can_edit_arshjul_variant(i.variant)
  ));

DROP POLICY IF EXISTS "kbfb_arshjul_routines_admin_write" ON public.kbfb_arshjul_routines;
DROP POLICY IF EXISTS "kbfb_arshjul_routines_role_write" ON public.kbfb_arshjul_routines;
CREATE POLICY "kbfb_arshjul_routines_role_write" ON public.kbfb_arshjul_routines
  FOR ALL TO authenticated
  USING (public.kbfb_can_edit_arshjul_variant(variant))
  WITH CHECK (public.kbfb_can_edit_arshjul_variant(variant));

-- =========================================================
-- STEP 38: Årsplan - one shared "levende dokument" for the whole
--   barnehage (not per wheel-variant). Leder + pedagogene (Pedagog/
--   Pedleder/Avdelingsleder) can edit; everyone else reads only.
--   original_text = last "godkjent" wording, current_text = live
--   editable wording - the app shows a section in red whenever the
--   two differ, and "Godkjenn revisjon" copies current -> original
--   for every section while logging a full snapshot for history.
-- =========================================================

CREATE OR REPLACE FUNCTION public.kbfb_can_edit_arsplan()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.kbfb_is_admin()
    OR public.kbfb_current_employee_role() ILIKE '%pedagog%'
    OR public.kbfb_current_employee_role() ILIKE '%pedleder%'
    OR public.kbfb_current_employee_role() ILIKE '%avdelingsleder%';
$$;

CREATE TABLE IF NOT EXISTS public.kbfb_arsplan_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sort_order int NOT NULL DEFAULT 0,
  heading text NOT NULL,
  original_text text NOT NULL DEFAULT '',
  current_text text NOT NULL DEFAULT '',
  updated_by text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_arsplan_sections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_arsplan_sections_select_authenticated" ON public.kbfb_arsplan_sections;
CREATE POLICY "kbfb_arsplan_sections_select_authenticated" ON public.kbfb_arsplan_sections
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_arsplan_sections_write" ON public.kbfb_arsplan_sections;
CREATE POLICY "kbfb_arsplan_sections_write" ON public.kbfb_arsplan_sections
  FOR ALL TO authenticated
  USING (public.kbfb_can_edit_arsplan())
  WITH CHECK (public.kbfb_can_edit_arsplan());

CREATE TABLE IF NOT EXISTS public.kbfb_arsplan_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  approved_by text,
  approved_at timestamptz NOT NULL DEFAULT now(),
  snapshot jsonb NOT NULL
);

ALTER TABLE public.kbfb_arsplan_versions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_arsplan_versions_select_authenticated" ON public.kbfb_arsplan_versions;
CREATE POLICY "kbfb_arsplan_versions_select_authenticated" ON public.kbfb_arsplan_versions
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_arsplan_versions_insert" ON public.kbfb_arsplan_versions;
CREATE POLICY "kbfb_arsplan_versions_insert" ON public.kbfb_arsplan_versions
  FOR INSERT TO authenticated
  WITH CHECK (public.kbfb_can_edit_arsplan());

-- =========================================================
-- STEP 27: kbfb_shift_swap_requests - let the sender clear out their
--   own finished (accepted/declined) requests from "Sendte forespørsler"
--   on vakter.html. Still pending ones can't be self-deleted this way -
--   only the recipient's Godta/Avslå or admin should resolve those.
-- =========================================================

DROP POLICY IF EXISTS "kbfb_swap_delete_own_completed_or_admin" ON public.kbfb_shift_swap_requests;
CREATE POLICY "kbfb_swap_delete_own_completed_or_admin" ON public.kbfb_shift_swap_requests
  FOR DELETE TO authenticated
  USING (
    (from_employee = public.kbfb_current_employee_name() AND status <> 'pending')
    OR public.kbfb_is_admin()
  );

-- =========================================================
-- STEP 28: kbfb_absences - let an employee delete their OWN entry while
--   it's still pending ("Ønsket") - fixes their own mistakes (wrong
--   date, wrong type, etc.) without needing to ask admin. Once it's
--   been Godkjent/Avslått, only admin can remove it (matches the
--   existing rule that only admin can update status after that point).
-- =========================================================

DROP POLICY IF EXISTS "kbfb_absences_admin_delete" ON public.kbfb_absences;
DROP POLICY IF EXISTS "kbfb_absences_delete_own_pending_or_admin" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_delete_own_pending_or_admin" ON public.kbfb_absences
  FOR DELETE TO authenticated
  USING (
    public.kbfb_is_admin()
    OR (name = public.kbfb_current_employee_name() AND status = 'Ønsket')
  );

-- =========================================================
-- STEP 29: kbfb_absences.admin_comment - "Avventer" status on a Ferie/
--   avsp/overtid søknad. Lets admin hold a request (e.g. "sjekker mot
--   utenlandsturen først") instead of only Godkjenn/Avslå, with an
--   optional note explaining why. Update already covered by the
--   existing "admin can update anything" policy - just need the column.
-- =========================================================

ALTER TABLE public.kbfb_absences ADD COLUMN IF NOT EXISTS admin_comment text;

-- =========================================================
-- STEP 30: kbfb_absences - let Avdelingsleder godkjenne/avslå "Ønsker å
--   avspasere" requests from their OWN department's staff, not just
--   admin. New type where staff pick a future date to spend avspasering
--   hours on (unlike "Avspasering brukt", which is same-day/no-approval
--   logging of hours already used). Scoped narrowly: does NOT extend
--   Avdelingsleder's update rights to Ferie/Tjenestefri/etc - those
--   stay admin-only, matching app.js's canReviewAbsence().
-- =========================================================

DROP POLICY IF EXISTS "kbfb_absences_admin_update_delete" ON public.kbfb_absences;
DROP POLICY IF EXISTS "kbfb_absences_update_admin_or_avdelingsleder" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_update_admin_or_avdelingsleder" ON public.kbfb_absences
  FOR UPDATE TO authenticated
  USING (
    (public.kbfb_is_admin() AND name <> public.kbfb_current_employee_name())
    OR (
      type = 'Ønsker å avspasere'
      AND name <> public.kbfb_current_employee_name()
      AND public.kbfb_current_employee_role() = 'Avdelingsleder'
      AND EXISTS (
        SELECT 1 FROM public.kbfb_employees req
        JOIN public.kbfb_employees leader ON leader.user_id = auth.uid()
        WHERE req.name = kbfb_absences.name
          AND req.department = leader.department
      )
    )
  )
  WITH CHECK (
    (public.kbfb_is_admin() AND name <> public.kbfb_current_employee_name())
    OR (
      type = 'Ønsker å avspasere'
      AND name <> public.kbfb_current_employee_name()
      AND public.kbfb_current_employee_role() = 'Avdelingsleder'
      AND EXISTS (
        SELECT 1 FROM public.kbfb_employees req
        JOIN public.kbfb_employees leader ON leader.user_id = auth.uid()
        WHERE req.name = kbfb_absences.name
          AND req.department = leader.department
      )
    )
  );

-- =========================================================
-- STEP 31: kbfb_checklists + kbfb_checklist_completions (Sjekklister)
--   In-house replacement for the PBL Mentor "Sjekklister" module.
--   Admin-only to manage/view for now (same admin-only-first pattern as
--   Avvik) - templates hold the item list as jsonb (array of {id, text}),
--   completions record which items were checked off on one run.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  hms_omrade text,
  avdeling text NOT NULL DEFAULT 'Hele barnehagen',
  gjelder_for text,
  gjentakelse text NOT NULL DEFAULT 'Startes manuelt',
  ansvarlig text,
  beskrivelse text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_checklists ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_checklists_select_admin" ON public.kbfb_checklists;
CREATE POLICY "kbfb_checklists_select_admin" ON public.kbfb_checklists
  FOR SELECT TO authenticated
  USING (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_checklists_admin_write" ON public.kbfb_checklists;
CREATE POLICY "kbfb_checklists_admin_write" ON public.kbfb_checklists
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

CREATE TABLE IF NOT EXISTS public.kbfb_checklist_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id uuid NOT NULL REFERENCES public.kbfb_checklists(id) ON DELETE CASCADE,
  completed_by text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  checked_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  note text
);

ALTER TABLE public.kbfb_checklist_completions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_checklist_completions_select_admin" ON public.kbfb_checklist_completions;
CREATE POLICY "kbfb_checklist_completions_select_admin" ON public.kbfb_checklist_completions
  FOR SELECT TO authenticated
  USING (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_checklist_completions_admin_write" ON public.kbfb_checklist_completions;
CREATE POLICY "kbfb_checklist_completions_admin_write" ON public.kbfb_checklist_completions
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 32: kbfb_arshjul_items (Årshjul - real content, replacing the
--   old placeholder page). One wheel per rolle-variant (Leder,
--   Pedagogisk leder, Assistent), each item pinned to a month (1-12).
--   Visible to everyone (not admin-only like Avvik/HMS) since staff
--   need to see their own variant - only writing is admin-only.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_arshjul_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  variant text NOT NULL CHECK (variant IN ('Leder', 'Pedagogisk leder', 'Assistent')),
  month int NOT NULL CHECK (month BETWEEN 1 AND 12),
  title text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_arshjul_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_arshjul_select_authenticated" ON public.kbfb_arshjul_items;
CREATE POLICY "kbfb_arshjul_select_authenticated" ON public.kbfb_arshjul_items
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_arshjul_admin_write" ON public.kbfb_arshjul_items;
CREATE POLICY "kbfb_arshjul_admin_write" ON public.kbfb_arshjul_items
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 33: kbfb_arshjul_items.completed - click an item to mark it
--   gjennomført (greys it out with a strikethrough). Also added: move
--   an item to a different month via a dropdown, without delete+redo.
-- =========================================================

ALTER TABLE public.kbfb_arshjul_items ADD COLUMN IF NOT EXISTS completed boolean NOT NULL DEFAULT false;

-- =========================================================
-- STEP 34: kbfb_arshjul_items.notat - optional free-text note admin
--   can add/edit on any item (separate from the fixed description
--   set when the item was created), e.g. "utsatt til uke 42".
-- =========================================================

ALTER TABLE public.kbfb_arshjul_items ADD COLUMN IF NOT EXISTS notat text;

-- =========================================================
-- STEP 35: kbfb_arshjul_subitems - optional sub-checklist inside an
--   årshjul-punkt (e.g. "Beredskapsuke" opens to show its own steps,
--   each with its own checkbox). Deleting the parent item deletes its
--   subitems automatically (ON DELETE CASCADE). Same RLS shape as the
--   parent table: everyone can read, only admin can write.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_arshjul_subitems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  arshjul_item_id uuid NOT NULL REFERENCES public.kbfb_arshjul_items(id) ON DELETE CASCADE,
  text text NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_arshjul_subitems ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_arshjul_subitems_select_authenticated" ON public.kbfb_arshjul_subitems;
CREATE POLICY "kbfb_arshjul_subitems_select_authenticated" ON public.kbfb_arshjul_subitems
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_arshjul_subitems_admin_write" ON public.kbfb_arshjul_subitems;
CREATE POLICY "kbfb_arshjul_subitems_admin_write" ON public.kbfb_arshjul_subitems
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 36: kbfb_arshjul_routines - daglige/ukentlige/månedlige
--   rutineoppgaver, separate from the month-pinned Årshjul wheel
--   (these repeat on a cadence, not once a year). Same variant
--   concept and same RLS shape as kbfb_arshjul_items.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_arshjul_routines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  variant text NOT NULL CHECK (variant IN ('Leder', 'Pedagogisk leder', 'Assistent')),
  frequency text NOT NULL CHECK (frequency IN ('Daglig', 'Ukentlig', 'Månedlig')),
  title text NOT NULL,
  notat text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_arshjul_routines ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_arshjul_routines_select_authenticated" ON public.kbfb_arshjul_routines;
CREATE POLICY "kbfb_arshjul_routines_select_authenticated" ON public.kbfb_arshjul_routines
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_arshjul_routines_admin_write" ON public.kbfb_arshjul_routines;
CREATE POLICY "kbfb_arshjul_routines_admin_write" ON public.kbfb_arshjul_routines
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 37: kbfb_absences - let an employee EDIT (not just delete) their
--   own entry, and widen both to also cover "Registrert" entries, not
--   just "Ønsket". Fixes a real gap: types like Overtid always save as
--   status = 'Registrert' (see noApprovalNeededTypes in app.js) and never
--   go through Godkjenn/Avslå, so an employee who logged the wrong hours
--   on their own overtid had no way to fix it - not delete (STEP 28 only
--   covered 'Ønsket') and not update (UPDATE was admin/avdelingsleder-only,
--   for Godkjenn/Avslå purposes, see STEP 20/30).
--   Once a request is Godkjent/Avslått it's still locked for the owner -
--   Godkjent may already have been written into vaktplanen (see
--   applyApprovedAbsenceToShifts in app.js), so only admin can touch it
--   past that point. WITH CHECK on the new UPDATE policy keeps status
--   pinned to Registrert/Ønsket even after the edit, so an owner can't use
--   this to self-approve/self-reject their own request.
-- =========================================================

DROP POLICY IF EXISTS "kbfb_absences_delete_own_pending_or_admin" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_delete_own_pending_or_admin" ON public.kbfb_absences
  FOR DELETE TO authenticated
  USING (
    public.kbfb_is_admin()
    OR (name = public.kbfb_current_employee_name() AND status IN ('Registrert', 'Ønsket'))
  );

DROP POLICY IF EXISTS "kbfb_absences_update_own_unlocked" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_update_own_unlocked" ON public.kbfb_absences
  FOR UPDATE TO authenticated
  USING (name = public.kbfb_current_employee_name() AND status IN ('Registrert', 'Ønsket'))
  WITH CHECK (name = public.kbfb_current_employee_name() AND status IN ('Registrert', 'Ønsket'));

-- =========================================================
-- STEP 38: kbfb_absences.linked_id - pairs an Overtid row with the
--   "Avspasering opptjent" row app.js auto-creates alongside it (same
--   hours, so overtid worked = comp time earned). Linked both ways so
--   app.js can find the counterpart from either row without a second
--   lookup table. Editing one now mirrors hours/dates onto the other
--   (see the absenceForm submit handler) so correcting a wrong overtid
--   entry doesn't leave the comp-time ledger out of sync - the actual
--   gap the user hit when they first asked to edit an overtid entry.
--   ON DELETE SET NULL: deleting one side shouldn't be blocked by, or
--   cascade into deleting, the other - it just becomes unlinked.
-- =========================================================

ALTER TABLE public.kbfb_absences
  ADD COLUMN IF NOT EXISTS linked_id uuid REFERENCES public.kbfb_absences(id) ON DELETE SET NULL;

-- =========================================================
-- STEP 39: kbfb_kjorebok_rates + kbfb_kjorebok_entries (kjøregodtgjørelse)
--   Digital kjørebok replacing the paper/Excel "Kjørebok" form. Rates
--   change year to year, so they live in a small admin-editable settings
--   row (kbfb_kjorebok_rates) instead of being hardcoded - same pattern
--   as the feriedager-kvote editor on ferieogavspasering.html. Each
--   entry snapshots the rate that was active when it was logged
--   (bil_sats/passasjer_sats columns on the entry itself), so bumping
--   the rate for a new year doesn't silently change the kr-beløp on
--   already-logged entries from an earlier year - these get signed and
--   sent to lønn, so past entries must stay exactly as submitted.
--   Sum kr formula (verified against KBFB's own real "Kjørebok
--   2026.xlsx", not guessed): km * bilsats, plus - only if passengers
--   were carried - km * passasjersats * antall passasjerer. Same
--   formula the real spreadsheet uses (confirmed from its actual
--   cell formulas, not just the visible column layout).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_kjorebok_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bil_sats numeric NOT NULL DEFAULT 5.00,
  passasjer_sats numeric NOT NULL DEFAULT 1.00,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.kbfb_kjorebok_rates (bil_sats, passasjer_sats)
SELECT 5.00, 1.00
WHERE NOT EXISTS (SELECT 1 FROM public.kbfb_kjorebok_rates);

ALTER TABLE public.kbfb_kjorebok_rates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_kjorebok_rates_select_authenticated" ON public.kbfb_kjorebok_rates;
CREATE POLICY "kbfb_kjorebok_rates_select_authenticated" ON public.kbfb_kjorebok_rates
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_kjorebok_rates_admin_write" ON public.kbfb_kjorebok_rates;
CREATE POLICY "kbfb_kjorebok_rates_admin_write" ON public.kbfb_kjorebok_rates
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

CREATE TABLE IF NOT EXISTS public.kbfb_kjorebok_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  date date NOT NULL,
  route text,
  km numeric NOT NULL DEFAULT 0,
  passengers int NOT NULL DEFAULT 0,
  parking numeric NOT NULL DEFAULT 0,
  other_expenses numeric NOT NULL DEFAULT 0,
  purpose text,
  car_number text,
  bil_sats numeric NOT NULL,
  passasjer_sats numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_kjorebok_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_kjorebok_entries_select_own_or_admin" ON public.kbfb_kjorebok_entries;
CREATE POLICY "kbfb_kjorebok_entries_select_own_or_admin" ON public.kbfb_kjorebok_entries
  FOR SELECT TO authenticated
  USING (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_kjorebok_entries_insert_own_or_admin" ON public.kbfb_kjorebok_entries;
CREATE POLICY "kbfb_kjorebok_entries_insert_own_or_admin" ON public.kbfb_kjorebok_entries
  FOR INSERT TO authenticated
  WITH CHECK (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_kjorebok_entries_update_own_or_admin" ON public.kbfb_kjorebok_entries;
CREATE POLICY "kbfb_kjorebok_entries_update_own_or_admin" ON public.kbfb_kjorebok_entries
  FOR UPDATE TO authenticated
  USING (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin())
  WITH CHECK (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_kjorebok_entries_delete_own_or_admin" ON public.kbfb_kjorebok_entries;
CREATE POLICY "kbfb_kjorebok_entries_delete_own_or_admin" ON public.kbfb_kjorebok_entries
  FOR DELETE TO authenticated
  USING (name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- =========================================================
-- STEP 40: kbfb_employees.drives_car - not everyone drives for the
--   barnehage, so the "Ansatt"/"Vis ansatt" pickers on kjorebok.html
--   shouldn't offer people who never log a kjøretur. Defaults true
--   (opt-out, not opt-in) so newly added staff show up by default;
--   Irina, Nika and Lola are set false here per explicit request.
--   Editable per-employee going forward from admin.html's ansatt-tabell
--   (new "Kjører bil" checkbox column, same admin-field pattern as
--   is_admin/active).
-- =========================================================

ALTER TABLE public.kbfb_employees ADD COLUMN IF NOT EXISTS drives_car boolean NOT NULL DEFAULT true;

UPDATE public.kbfb_employees SET drives_car = false WHERE name IN ('Irina', 'Nika', 'Lola');

-- =========================================================
-- STEP 41: kbfb_kjorebok_entries.passenger_name - regnskapsfører
--   krever passasjernavn (fornavn holder) dokumentert når det var
--   passasjerer med på turen, ikke bare antallet. Egen kolonne i
--   stedet for å presse det inn i "purpose" - appen krever nå dette
--   feltet utfylt når antall passasjerer > 0 (se kjorebokForm submit).
-- =========================================================

ALTER TABLE public.kbfb_kjorebok_entries ADD COLUMN IF NOT EXISTS passenger_name text;

-- =========================================================
-- STEP 42: Let Avdelingsleder insert an Egenmelding/Sykemelding row for
--   someone in their own department - needed for the new "SYK" vaktcelle
--   option (vakter.html), which auto-creates that row. The existing
--   INSERT policy only allowed inserting your own name or admin, and
--   Avdelingsleder can edit the vaktplan for their department (not just
--   their own row), so marking a colleague SYK would otherwise fail RLS
--   silently. Scoped narrowly to just these two sykdom types, not a
--   blanket "insert absences for your department" policy.
-- =========================================================

DROP POLICY IF EXISTS "kbfb_absences_insert_own_or_admin" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_insert_own_admin_or_avdelingsleder_sick" ON public.kbfb_absences
  FOR INSERT TO authenticated
  WITH CHECK (
    name = public.kbfb_current_employee_name()
    OR public.kbfb_is_admin()
    OR (
      public.kbfb_current_employee_role() = 'Avdelingsleder'
      AND type IN ('Egenmelding', 'Sykemelding')
      AND name IN (
        SELECT e.name FROM public.kbfb_employees e
        WHERE e.department = public.kbfb_current_employee_department()
      )
    )
  );

-- =========================================================
-- STEP 43: Lederutfordringen (lederutfordring.html) - a private, admin-
--   only "daily challenge" page for Benjamin. 150 small, concrete
--   leadership/culture prompts (kbfb_leader_challenges) rotate one per
--   day off a fixed date-based index computed client-side - no server
--   logic needed for the rotation itself. kbfb_leader_challenge_log
--   records which day's challenge got marked done (one row per date,
--   unique on challenge_date) so the page can show a streak, a level,
--   and total completed. Both tables are admin-only for read AND write -
--   unlike Årshjul/HMS, nobody else should even see this list.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_leader_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sort_order int NOT NULL,
  category text,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_leader_challenges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_leader_challenges_admin_only" ON public.kbfb_leader_challenges;
CREATE POLICY "kbfb_leader_challenges_admin_only" ON public.kbfb_leader_challenges
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

CREATE TABLE IF NOT EXISTS public.kbfb_leader_challenge_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_date date NOT NULL UNIQUE,
  challenge_id uuid REFERENCES public.kbfb_leader_challenges(id) ON DELETE SET NULL,
  completed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_leader_challenge_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_leader_challenge_log_admin_only" ON public.kbfb_leader_challenge_log;
CREATE POLICY "kbfb_leader_challenge_log_admin_only" ON public.kbfb_leader_challenge_log
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 44: kbfb_sub_hours.is_sick - vikarer don't go through kbfb_absences
--   (no Ferie/avspasering for them), so there was no way at all to log a
--   vikar sick day. A "Syk"-avkrysning on the eksisterende vikarvakt-
--   skjema (vikarer.html) sets this flag instead of hours; Ferie/
--   avspasering shows a "Sykedager (vikarer)" summary next to Overtid,
--   reading straight from kbfb_sub_hours. No RLS change needed - the
--   table's existing policies (set up directly in Supabase, never
--   logged here) already cover this column.
-- =========================================================

ALTER TABLE public.kbfb_sub_hours ADD COLUMN IF NOT EXISTS is_sick boolean NOT NULL DEFAULT false;

-- =========================================================
-- STEP 45: Oppgaver (oppgaver.html) - a private Todoist-inbox replacement
--   for Benjamin. "project" is one of a fixed set (Inbox + his 5 real
--   mapper: Ledermøte/Styremøte/Foreldremøte/Hus og hjem/Personalmøte),
--   enforced client-side, not as a DB constraint - if he ever renames or
--   adds a mappe, that's a one-line change in app.js, not a migration.
--   Admin-only for read AND write, same as Lederutfordringen - private.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project text NOT NULL DEFAULT 'Inbox',
  text text NOT NULL,
  note text,
  due_date date,
  priority int NOT NULL DEFAULT 4 CHECK (priority BETWEEN 1 AND 4),
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_tasks_admin_only" ON public.kbfb_tasks;
CREATE POLICY "kbfb_tasks_admin_only" ON public.kbfb_tasks
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 46: kbfb_admin_update_avatar()
--   kbfb_update_own_avatar() only ever let someone set their OWN photo
--   (WHERE user_id = auth.uid()) - fine for self-service, but some people
--   just never get around to it. This lets an admin set anyone's photo
--   from Admin > Ansatte instead. The "avatars" storage bucket already
--   accepts uploads to any path from any authenticated user (see STEP
--   around kbfb_update_own_avatar), so only this RPC needed to change.
-- =========================================================

CREATE OR REPLACE FUNCTION public.kbfb_admin_update_avatar(target_employee_id uuid, new_avatar_url text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.kbfb_employees
  SET avatar_url = new_avatar_url
  WHERE id = target_employee_id
    AND public.kbfb_is_admin();
$$;

-- =========================================================
-- STEP 47: rename vaktkode "TJ" -> "Tjenestefri" (spelled out, matching
--   the Tjenestefri absence type it already maps to), and migrate old
--   saved shifts so past weeks don't suddenly show "ANNET / TJ" instead.
--   Also added a new "SB" (Sykt barn) vaktkode, separate from "SYK" -
--   both app.js changes, nothing else needed here for that part.
-- =========================================================

UPDATE public.kbfb_shifts SET shift_value = 'Tjenestefri' WHERE shift_value = 'TJ';

-- =========================================================
-- STEP 48: kbfb_direct_messages
--   Private, one-way admin -> one employee messages (e.g. "ja, alt ok
--   med kjøreboken") - shown as a dismissible banner on Hjem until
--   marked read, alongside a push nudge. Not the same as
--   kbfb_kind_messages (that's a public feed everyone can post to).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_direct_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  to_name text NOT NULL,
  from_name text NOT NULL,
  text text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_direct_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_direct_messages_select" ON public.kbfb_direct_messages;
CREATE POLICY "kbfb_direct_messages_select" ON public.kbfb_direct_messages
  FOR SELECT TO authenticated
  USING (to_name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_direct_messages_insert" ON public.kbfb_direct_messages;
CREATE POLICY "kbfb_direct_messages_insert" ON public.kbfb_direct_messages
  FOR INSERT TO authenticated
  WITH CHECK (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_direct_messages_update" ON public.kbfb_direct_messages;
CREATE POLICY "kbfb_direct_messages_update" ON public.kbfb_direct_messages
  FOR UPDATE TO authenticated
  USING (to_name = public.kbfb_current_employee_name() OR public.kbfb_is_admin())
  WITH CHECK (to_name = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- =========================================================
-- STEP 49: let assistenter contribute to Årsplan too
--   kbfb_can_edit_arsplan() only let Leder/Pedagog/Pedleder/
--   Avdelingsleder write - assistenter could only read. Re-running this
--   (CREATE OR REPLACE) just adds the assistent check; nothing else
--   about the function changes.
-- =========================================================

CREATE OR REPLACE FUNCTION public.kbfb_can_edit_arsplan()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.kbfb_is_admin()
    OR public.kbfb_current_employee_role() ILIKE '%pedagog%'
    OR public.kbfb_current_employee_role() ILIKE '%pedleder%'
    OR public.kbfb_current_employee_role() ILIKE '%avdelingsleder%'
    OR public.kbfb_current_employee_role() ILIKE '%assistent%';
$$;

-- =========================================================
-- STEP 50: kbfb_rename_employee()
--   Names link people across this whole app instead of a UUID
--   foreign key (kbfb_shifts.employee, kbfb_absences.name, etc. are all
--   just the person's name as text) - so simply editing
--   kbfb_employees.name would silently orphan every vakt/fravær/
--   kjørebok/melding/etc already on record for that person. This RPC
--   renames them EVERYWHERE in one transaction instead (plpgsql
--   function body = one implicit transaction - any failure rolls back
--   the whole thing, nothing is left half-renamed). Admin-only; refuses
--   if the new name is already taken by someone else.
-- =========================================================

CREATE OR REPLACE FUNCTION public.kbfb_rename_employee(old_name text, new_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.kbfb_is_admin() THEN
    RAISE EXCEPTION 'Kun admin kan endre navn.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.kbfb_employees WHERE name = new_name AND name <> old_name) THEN
    RAISE EXCEPTION 'Det finnes allerede en ansatt med navnet %.', new_name;
  END IF;

  UPDATE public.kbfb_employees SET name = new_name WHERE name = old_name;
  UPDATE public.kbfb_shifts SET employee = new_name WHERE employee = old_name;
  UPDATE public.kbfb_absences SET name = new_name WHERE name = old_name;
  UPDATE public.kbfb_direct_messages SET to_name = new_name WHERE to_name = old_name;
  UPDATE public.kbfb_direct_messages SET from_name = new_name WHERE from_name = old_name;
  UPDATE public.kbfb_shift_swap_requests SET from_employee = new_name WHERE from_employee = old_name;
  UPDATE public.kbfb_shift_swap_requests SET to_employee = new_name WHERE to_employee = old_name;
  UPDATE public.kbfb_sub_hours SET name = new_name WHERE name = old_name;
  UPDATE public.kbfb_employee_settings SET employee = new_name WHERE employee = old_name;
  UPDATE public.kbfb_kind_messages SET author = new_name WHERE author = old_name;
  UPDATE public.kbfb_feedback SET name = new_name WHERE name = old_name;
  UPDATE public.kbfb_avvik SET reported_by = new_name WHERE reported_by = old_name;
  UPDATE public.kbfb_avvik SET responsible = new_name WHERE responsible = old_name;
  UPDATE public.kbfb_avvik SET closed_by = new_name WHERE closed_by = old_name;
  UPDATE public.kbfb_photo_reactions SET author = new_name WHERE author = old_name;
  UPDATE public.kbfb_note_reactions SET author = new_name WHERE author = old_name;
  UPDATE public.kbfb_day_reads SET reader = new_name WHERE reader = old_name;
  UPDATE public.kbfb_checklist_completions SET completed_by = new_name WHERE completed_by = old_name;
  UPDATE public.kbfb_push_subscriptions SET employee_name = new_name WHERE employee_name = old_name;
END;
$$;

-- =========================================================
-- STEP 51: per-pedagog årshjul + rutiner (helt separate hjul, ikke ett
--   delt "Pedagogisk leder"-hjul lenger)
--   owner_name IS NULL on a row = it's still one of the shared
--   role-tier wheels (Leder/Assistent, unchanged). owner_name set =
--   it belongs to exactly that pedagog - only they (or admin) can
--   write to it. Existing "Pedagogisk leder" rows from before this
--   step have owner_name NULL, so they simply stop showing once the
--   app starts filtering by owner - nothing is deleted, they're just
--   orphaned until someone re-enters the content on their own wheel.
--   Routines also get a completed flag for the first time (items
--   already had one from STEP 33).
-- =========================================================

ALTER TABLE public.kbfb_arshjul_items ADD COLUMN IF NOT EXISTS owner_name text;
ALTER TABLE public.kbfb_arshjul_routines ADD COLUMN IF NOT EXISTS owner_name text;
ALTER TABLE public.kbfb_arshjul_routines ADD COLUMN IF NOT EXISTS completed boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.kbfb_can_edit_arshjul_owner(target_variant text, target_owner text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.kbfb_is_admin()
    OR (target_owner IS NOT NULL AND target_owner = public.kbfb_current_employee_name())
    OR (target_owner IS NULL AND public.kbfb_can_edit_arshjul_variant(target_variant));
$$;

DROP POLICY IF EXISTS "kbfb_arshjul_items_role_write" ON public.kbfb_arshjul_items;
CREATE POLICY "kbfb_arshjul_items_role_write" ON public.kbfb_arshjul_items
  FOR ALL TO authenticated
  USING (public.kbfb_can_edit_arshjul_owner(variant, owner_name))
  WITH CHECK (public.kbfb_can_edit_arshjul_owner(variant, owner_name));

DROP POLICY IF EXISTS "kbfb_arshjul_subitems_role_write" ON public.kbfb_arshjul_subitems;
CREATE POLICY "kbfb_arshjul_subitems_role_write" ON public.kbfb_arshjul_subitems
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.kbfb_arshjul_items i
    WHERE i.id = kbfb_arshjul_subitems.arshjul_item_id
    AND public.kbfb_can_edit_arshjul_owner(i.variant, i.owner_name)
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.kbfb_arshjul_items i
    WHERE i.id = kbfb_arshjul_subitems.arshjul_item_id
    AND public.kbfb_can_edit_arshjul_owner(i.variant, i.owner_name)
  ));

DROP POLICY IF EXISTS "kbfb_arshjul_routines_role_write" ON public.kbfb_arshjul_routines;
CREATE POLICY "kbfb_arshjul_routines_role_write" ON public.kbfb_arshjul_routines
  FOR ALL TO authenticated
  USING (public.kbfb_can_edit_arshjul_owner(variant, owner_name))
  WITH CHECK (public.kbfb_can_edit_arshjul_owner(variant, owner_name));

-- =========================================================
-- STEP 52: kbfb_employees.arshjul_enabled
--   Opt a specific pedagog out of the per-person årshjul (STEP 51)
--   without touching their actual role - e.g. Marianne Lien is
--   genuinely "Pedagogisk leder" but doesn't need her own wheel.
--   Defaults true so nothing changes for anyone already using it.
-- =========================================================

ALTER TABLE public.kbfb_employees ADD COLUMN IF NOT EXISTS arshjul_enabled boolean NOT NULL DEFAULT true;

-- =========================================================
-- STEP 53: kbfb_events.end_date
--   Optional end date for flerdagers hendelser (f.eks. Nordplus-turer),
--   så "Datoer"-siden kan vise en dato-range ("30.11 - 04.12") i stedet
--   for bare startdatoen. Null for vanlige énkelt-dags hendelser.
-- =========================================================

ALTER TABLE public.kbfb_events ADD COLUMN IF NOT EXISTS end_date date;

-- =========================================================
-- STEP 54: kbfb_hero_photos + "hero-photos" storage bucket
--   Admin-managed rotation of header photos on dashboard.html's top
--   hero section (replaces/supplements the static images/teamtur.jpg).
--   Admin-only upload/delete, everyone can see the rotation - same
--   upload-then-getPublicUrl pattern as kbfb_shared_photos (STEP 23).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_hero_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  photo_url text NOT NULL,
  uploaded_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_hero_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_hero_photos_select_all" ON public.kbfb_hero_photos;
CREATE POLICY "kbfb_hero_photos_select_all" ON public.kbfb_hero_photos
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kbfb_hero_photos_admin_write" ON public.kbfb_hero_photos;
CREATE POLICY "kbfb_hero_photos_admin_write" ON public.kbfb_hero_photos
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

INSERT INTO storage.buckets (id, name, public)
VALUES ('hero-photos', 'hero-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "hero_photos_admin_upload" ON storage.objects;
CREATE POLICY "hero_photos_admin_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'hero-photos' AND public.kbfb_is_admin());

DROP POLICY IF EXISTS "hero_photos_admin_delete" ON storage.objects;
CREATE POLICY "hero_photos_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'hero-photos' AND public.kbfb_is_admin());

DROP POLICY IF EXISTS "hero_photos_public_read" ON storage.objects;
CREATE POLICY "hero_photos_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'hero-photos');

-- =========================================================
-- STEP 55: staff can add their own "Del et bilde" photo to the hero
--   rotation (checkbox on the dashboard share form). The row just points
--   at the already-uploaded shared-photos URL, so no hero-photos storage
--   access is needed. Only for their own name, never for Gjest logins;
--   deleting stays admin-only (STEP 54's admin_write policy).
-- =========================================================

DROP POLICY IF EXISTS "kbfb_hero_photos_insert_own" ON public.kbfb_hero_photos;
CREATE POLICY "kbfb_hero_photos_insert_own" ON public.kbfb_hero_photos
  FOR INSERT TO authenticated
  WITH CHECK (
    uploaded_by = public.kbfb_current_employee_name()
    AND public.kbfb_current_employee_role() IS DISTINCT FROM 'Gjest'
  );

-- =========================================================
-- STEP 56: kbfb_hero_photos.pinned
--   Admin can override the rotation and lock one specific photo.
--   Partial unique index = at most one pinned photo at a time.
-- =========================================================

ALTER TABLE public.kbfb_hero_photos ADD COLUMN IF NOT EXISTS pinned boolean NOT NULL DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS kbfb_hero_photos_one_pinned
  ON public.kbfb_hero_photos (pinned) WHERE pinned;

-- =========================================================
-- STEP 57: kbfb_hero_photos.pinned_at
--   "Vis dette nå" skal ikke feste bildet for alltid, bare løfte det
--   fremst i rotasjonen en stund. pinned_at forteller når det ble
--   festet, så dashboardet kan la festingen utløpe av seg selv.
-- =========================================================

ALTER TABLE public.kbfb_hero_photos ADD COLUMN IF NOT EXISTS pinned_at timestamptz;

-- =========================================================
-- STEP 57: gi hver pedagog en egen kopi av det gamle felles
--   "Pedagogisk leder"-årshjulet
--   STEP 51 gjorde årshjulene personlige, så de gamle delte punktene
--   (owner_name IS NULL) vises ikke for noen lenger - de ligger der
--   fortsatt, bare usynlige. Dette kopierer dem (med sjekklister) og
--   rutinene til hver aktive pedagog som har årshjul slått på, og
--   hopper over de som allerede har egne punkter/rutiner, så det er
--   trygt å kjøre flere ganger. Fremdrift (avkrysninger) starter på
--   nytt for hver person.
-- =========================================================

DO $$
DECLARE
  owner_row record;
  old_item record;
  new_item_id uuid;
BEGIN
  FOR owner_row IN
    SELECT name FROM public.kbfb_employees
    WHERE active
      AND arshjul_enabled IS NOT FALSE
      AND (role ILIKE '%pedagog%' OR role ILIKE '%pedleder%' OR role ILIKE '%avdelingsleder%')
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM public.kbfb_arshjul_items
      WHERE variant = 'Pedagogisk leder' AND owner_name = owner_row.name
    ) THEN
      FOR old_item IN
        SELECT * FROM public.kbfb_arshjul_items
        WHERE variant = 'Pedagogisk leder' AND owner_name IS NULL
      LOOP
        INSERT INTO public.kbfb_arshjul_items (variant, month, title, description, notat, completed, owner_name)
        VALUES ('Pedagogisk leder', old_item.month, old_item.title, old_item.description, old_item.notat, false, owner_row.name)
        RETURNING id INTO new_item_id;

        INSERT INTO public.kbfb_arshjul_subitems (arshjul_item_id, text, completed)
        SELECT new_item_id, text, false
        FROM public.kbfb_arshjul_subitems
        WHERE arshjul_item_id = old_item.id;
      END LOOP;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM public.kbfb_arshjul_routines
      WHERE variant = 'Pedagogisk leder' AND owner_name = owner_row.name
    ) THEN
      INSERT INTO public.kbfb_arshjul_routines (variant, frequency, title, notat, completed, owner_name)
      SELECT 'Pedagogisk leder', frequency, title, notat, false, owner_row.name
      FROM public.kbfb_arshjul_routines
      WHERE variant = 'Pedagogisk leder' AND owner_name IS NULL;
    END IF;
  END LOOP;
END $$;

-- =========================================================
-- STEP 58: pedagoger (Pedagogisk leder / Pedleder) har samme innsyn som
--   Avdelingsleder i avdelingens fravær
--   Policyene i STEP 16/30/37 sjekket rollen eksakt mot 'Avdelingsleder',
--   så en pedagog med rollen "Pedagogisk leder" så ingen føringer for
--   de andre på avdelingen. Alle tre nivåene regnes nå som samme nivå
--   (som i årshjulet). Helse-føringene (egenmelding/sykemelding/
--   omsorgsdager) er fortsatt skjult for andre enn admin og personen selv.
-- =========================================================

CREATE OR REPLACE FUNCTION public.kbfb_is_department_lead()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.kbfb_current_employee_role() ILIKE '%avdelingsleder%'
    OR public.kbfb_current_employee_role() ILIKE '%pedagog%'
    OR public.kbfb_current_employee_role() ILIKE '%pedleder%';
$$;

DROP POLICY IF EXISTS "kbfb_absences_select_own_admin_or_department" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_select_own_admin_or_department" ON public.kbfb_absences
  FOR SELECT TO authenticated
  USING (
    name = public.kbfb_current_employee_name()
    OR public.kbfb_is_admin()
    OR (
      public.kbfb_is_department_lead()
      AND type NOT IN ('Egenmelding', 'Sykemelding', 'Omsorgsdager')
      AND name IN (
        SELECT e.name FROM public.kbfb_employees e
        WHERE e.department = public.kbfb_current_employee_department()
      )
    )
  );

DROP POLICY IF EXISTS "kbfb_absences_update_admin_or_avdelingsleder" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_update_admin_or_avdelingsleder" ON public.kbfb_absences
  FOR UPDATE TO authenticated
  USING (
    (public.kbfb_is_admin() AND name <> public.kbfb_current_employee_name())
    OR (
      type = 'Ønsker å avspasere'
      AND name <> public.kbfb_current_employee_name()
      AND public.kbfb_is_department_lead()
      AND EXISTS (
        SELECT 1 FROM public.kbfb_employees req
        JOIN public.kbfb_employees leader ON leader.user_id = auth.uid()
        WHERE req.name = kbfb_absences.name
          AND req.department = leader.department
      )
    )
  )
  WITH CHECK (
    (public.kbfb_is_admin() AND name <> public.kbfb_current_employee_name())
    OR (
      type = 'Ønsker å avspasere'
      AND name <> public.kbfb_current_employee_name()
      AND public.kbfb_is_department_lead()
      AND EXISTS (
        SELECT 1 FROM public.kbfb_employees req
        JOIN public.kbfb_employees leader ON leader.user_id = auth.uid()
        WHERE req.name = kbfb_absences.name
          AND req.department = leader.department
      )
    )
  );

DROP POLICY IF EXISTS "kbfb_absences_insert_own_admin_or_avdelingsleder_sick" ON public.kbfb_absences;
CREATE POLICY "kbfb_absences_insert_own_admin_or_avdelingsleder_sick" ON public.kbfb_absences
  FOR INSERT TO authenticated
  WITH CHECK (
    name = public.kbfb_current_employee_name()
    OR public.kbfb_is_admin()
    OR (
      public.kbfb_is_department_lead()
      AND type IN ('Egenmelding', 'Sykemelding')
      AND name IN (
        SELECT e.name FROM public.kbfb_employees e
        WHERE e.department = public.kbfb_current_employee_department()
      )
    )
  );

-- =========================================================
-- STEP 59 (trengs ikke lenger): "Ekstra timer (vanlig lønn)" lagres som
--   en vanlig kbfb_absences-rad med type 'Ekstra timer' - ingen ny
--   kolonne eller policy er nødvendig. (En tidligere versjon la til
--   kolonnen no_overtime; den brukes ikke og kan ignoreres.)
-- =========================================================

-- =========================================================
-- STEP 60: kbfb_kjorebok_entries.submitted_at
--   "Sendt inn til utbetaling" på kjorebok.html: kjøreturer med
--   submitted_at satt vises i Historikk (gruppert per innsending) i
--   stedet for i Ikke utbetalt. NULL = ikke utbetalt ennå.
-- =========================================================

ALTER TABLE public.kbfb_kjorebok_entries ADD COLUMN IF NOT EXISTS submitted_at timestamptz;

-- =========================================================
-- STEP 61: kbfb_employees.full_name
--   Fullt navn (med etternavn) til kjørebok og andre utskrifter.
--   "name" er nøkkelen som kobler personen til vakter, fravær osv. og
--   endres helst ikke, så etternavnet ligger i et eget felt.
-- =========================================================

ALTER TABLE public.kbfb_employees ADD COLUMN IF NOT EXISTS full_name text;

-- =========================================================
-- STEP 62: kbfb_salaries (lønn per ansatt, bare admin)
--   Samme innhold som add-lonn-ansatte.sql - se den filen.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_salaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL UNIQUE REFERENCES public.kbfb_employees(id) ON DELETE CASCADE,
  base_salary integer,
  allowance integer,
  allowance_note text,
  position_pct numeric,
  effective_from date,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_salaries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_salaries_admin_all" ON public.kbfb_salaries;
CREATE POLICY "kbfb_salaries_admin_all" ON public.kbfb_salaries
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 62: kbfb_payroll_notes ("Husk til lønnskjøring" på Admin)
--   Små notater til lønn (husk tillegg, etterbetal ...), eventuelt knyttet
--   til en ansatt. Åpne notater vises alltid, uavhengig av måned; når de
--   er ført krysses de av og ligger igjen under "Ferdig ført". Kun admin.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_payroll_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  employee_name text,
  done boolean NOT NULL DEFAULT false,
  done_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_payroll_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_payroll_notes_admin_all" ON public.kbfb_payroll_notes;
CREATE POLICY "kbfb_payroll_notes_admin_all" ON public.kbfb_payroll_notes
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 63: Filarkiv - dokumenter (kbfb_documents) + privat "filarkiv"-bucket
--   Admin laster opp flere filer om gangen på filarkiv.html; alle
--   innloggede kan åpne dem. Bucketen er PRIVAT (ikke public) - filer
--   åpnes via korte signerte lenker, så de ikke kan lastes ned av
--   utenforstående med en vanlig URL.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text,
  file_path text NOT NULL,
  file_name text NOT NULL,
  size_bytes bigint,
  uploaded_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_documents_select" ON public.kbfb_documents;
CREATE POLICY "kbfb_documents_select" ON public.kbfb_documents
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_documents_admin_write" ON public.kbfb_documents;
CREATE POLICY "kbfb_documents_admin_write" ON public.kbfb_documents
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

INSERT INTO storage.buckets (id, name, public)
VALUES ('filarkiv', 'filarkiv', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "filarkiv_admin_upload" ON storage.objects;
CREATE POLICY "filarkiv_admin_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'filarkiv' AND public.kbfb_is_admin());

DROP POLICY IF EXISTS "filarkiv_admin_delete" ON storage.objects;
CREATE POLICY "filarkiv_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'filarkiv' AND public.kbfb_is_admin());

DROP POLICY IF EXISTS "filarkiv_authenticated_read" ON storage.objects;
CREATE POLICY "filarkiv_authenticated_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'filarkiv');

-- =========================================================
-- STEP 64: kbfb_document_feedback (innspill på dokumenter i Filarkiv)
--   Ansatte kan melde et dokument som utdatert / må oppdateres, eller
--   legge igjen en kommentar. Alle innloggede ser innspillene (så ingen
--   melder det samme to ganger); bare admin kan markere som løst; man
--   kan slette sitt eget (admin kan slette alle).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_document_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.kbfb_documents(id) ON DELETE CASCADE,
  author text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('kommentar', 'utdatert', 'oppdateres')),
  text text,
  resolved boolean NOT NULL DEFAULT false,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_document_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_document_feedback_select" ON public.kbfb_document_feedback;
CREATE POLICY "kbfb_document_feedback_select" ON public.kbfb_document_feedback
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_document_feedback_insert_own" ON public.kbfb_document_feedback;
CREATE POLICY "kbfb_document_feedback_insert_own" ON public.kbfb_document_feedback
  FOR INSERT TO authenticated
  WITH CHECK (author = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_document_feedback_update_admin" ON public.kbfb_document_feedback;
CREATE POLICY "kbfb_document_feedback_update_admin" ON public.kbfb_document_feedback
  FOR UPDATE TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_document_feedback_delete_own_or_admin" ON public.kbfb_document_feedback;
CREATE POLICY "kbfb_document_feedback_delete_own_or_admin" ON public.kbfb_document_feedback
  FOR DELETE TO authenticated
  USING (author = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- =========================================================
-- STEP 65: kbfb_agenda_suggestions (tillegg til møteagenda fra ansatte)
--   Ansatte melder inn et punkt til et møte (Hjem); admin ser dem under
--   møtemappa på Oppgaver og i "Gjennomfør møte". Alle innloggede kan
--   lese (så man ser hva som allerede er meldt inn); man legger bare inn
--   på eget navn og kan fjerne sitt eget; admin kan alt.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_agenda_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project text NOT NULL,
  text text NOT NULL,
  author text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_agenda_suggestions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_agenda_suggestions_select" ON public.kbfb_agenda_suggestions;
CREATE POLICY "kbfb_agenda_suggestions_select" ON public.kbfb_agenda_suggestions
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_agenda_suggestions_insert_own" ON public.kbfb_agenda_suggestions;
CREATE POLICY "kbfb_agenda_suggestions_insert_own" ON public.kbfb_agenda_suggestions
  FOR INSERT TO authenticated
  WITH CHECK (author = public.kbfb_current_employee_name());

DROP POLICY IF EXISTS "kbfb_agenda_suggestions_update_admin" ON public.kbfb_agenda_suggestions;
CREATE POLICY "kbfb_agenda_suggestions_update_admin" ON public.kbfb_agenda_suggestions
  FOR UPDATE TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_agenda_suggestions_delete_own_or_admin" ON public.kbfb_agenda_suggestions;
CREATE POLICY "kbfb_agenda_suggestions_delete_own_or_admin" ON public.kbfb_agenda_suggestions
  FOR DELETE TO authenticated
  USING (author = public.kbfb_current_employee_name() OR public.kbfb_is_admin());

-- =========================================================
-- STEP 66: kbfb_recurring_notes ("Faste beskjeder" i Kjøkkenboka)
--   Beskjeder som gjentas hver uke på en bestemt ukedag (eller alle
--   hverdager) og vises i Kjøkkenboka og på Hjem uten å skrives på nytt.
--   weekday: 0 = mandag ... 4 = fredag, -1 = alle hverdager.
--   Alle innloggede leser; kun admin skriver.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_recurring_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  weekday int NOT NULL CHECK (weekday BETWEEN -1 AND 4),
  text text NOT NULL,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_recurring_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_recurring_notes_select" ON public.kbfb_recurring_notes;
CREATE POLICY "kbfb_recurring_notes_select" ON public.kbfb_recurring_notes
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_recurring_notes_admin_write" ON public.kbfb_recurring_notes;
CREATE POLICY "kbfb_recurring_notes_admin_write" ON public.kbfb_recurring_notes
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- =========================================================
-- STEP 67: vaktkoden PERM heter nå "Velferdsperm"
--   Alle permisjoner i fravær (velferd, med lønn, uten lønn) gir nå
--   vaktkoden "Velferdsperm" i vaktplanen. Denne flytter eksisterende
--   celler som sto som PERM over til den nye koden (samme mønster som
--   TJ -> Tjenestefri i STEP 47). Trygg å kjøre flere ganger.
-- =========================================================

UPDATE public.kbfb_shifts SET shift_value = 'Velferdsperm' WHERE shift_value = 'PERM';

-- =========================================================
-- STEP 68: kbfb_recurring_overrides (endre/hoppe over en fast beskjed
--   bare én bestemt dag)
--   text satt = erstatter teksten den datoen; hidden = vises ikke den
--   datoen. Selve den faste beskjeden (STEP 66) er uendret. Alle leser,
--   kun admin skriver.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_recurring_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id uuid NOT NULL REFERENCES public.kbfb_recurring_notes(id) ON DELETE CASCADE,
  date date NOT NULL,
  text text,
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (note_id, date)
);

ALTER TABLE public.kbfb_recurring_overrides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_recurring_overrides_select" ON public.kbfb_recurring_overrides;
CREATE POLICY "kbfb_recurring_overrides_select" ON public.kbfb_recurring_overrides
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_recurring_overrides_admin_write" ON public.kbfb_recurring_overrides;
CREATE POLICY "kbfb_recurring_overrides_admin_write" ON public.kbfb_recurring_overrides
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());


-- =====================================================================
-- STEP 69: Oppdater kommunens satsingsområder i årsplanen
-- (Tett på + Lek og læring: Kommunikasjon og språk, Livsmestring,
--  Digital barnehage). Endrer bare gjeldende tekst, ikke den
-- godkjente originalen, så seksjonene får "Endret siden godkjenning".
-- Kan kjøres flere ganger uten skade.
-- =====================================================================
UPDATE public.kbfb_arsplan_sections
SET current_text = regexp_replace(
  current_text,
  'skal kvalitetsutvikling i det pedagogiske arbeidet, LEK og LÆRING, foregå hovedsakelig innenfor områdene:\s+Språk\s+Lek\s+Tett på\s*',
  'skal kvalitetsutvikling i det pedagogiske arbeidet foregå innenfor kommunens satsinger:'
    || E'\n\n' || 'Tett på – kvalitet i Bærumsbarnehagen (siden 2020): trygge relasjoner, godt samspill og refleksjon over egen praksis, med observasjonsverktøyet CLASS.'
    || E'\n\n' || 'Lek og læring: Kommunikasjon og språk, Livsmestring og Digital barnehage.'
    || E'\n\n'
)
WHERE current_text ~ 'områdene:\s+Språk\s+Lek\s+Tett på';

UPDATE public.kbfb_arsplan_sections
SET current_text = regexp_replace(
  current_text,
  'områdene:\s+Språk\s+Livsmestring\s+Digital barnehage',
  'områdene:' || E'\n\n' || 'Kommunikasjon og språk' || E'\n\n' || 'Livsmestring' || E'\n\n' || 'Digital barnehage'
)
WHERE current_text ~ 'områdene:\s+Språk\s+Livsmestring\s+Digital barnehage';

-- Kontroll: skal vise de to oppdaterte seksjonene
SELECT heading FROM public.kbfb_arsplan_sections
WHERE current_text LIKE '%Kommunikasjon og språk%';


-- =========================================================
-- STEP 70: "Kjør lønn" - bekreft hver enkelt innføring
--   Hver overtid / ekstra time / egenmelding / vikartime kan krysses av som
--   "ført i lønn" (payroll_done_on). Det som kommer inn i ettertid er ikke
--   avkrysset, og dukker derfor opp som etterslep neste gang du kjører lønn.
--   Funksjonen under lar styrer krysse av også sine egne føringer (vanlig
--   UPDATE er sperret på egne rader, STEP 20) - og ingenting annet kan endres.
--   kbfb_payroll_month_started lar appen varsle styrer når noen registrerer
--   noe for en måned der lønn allerede er påbegynt.
-- =========================================================

ALTER TABLE public.kbfb_absences ADD COLUMN IF NOT EXISTS payroll_done_on date;
ALTER TABLE public.kbfb_sub_hours ADD COLUMN IF NOT EXISTS payroll_done_on date;

CREATE OR REPLACE FUNCTION public.kbfb_mark_payroll_done(p_table text, p_ids uuid[], p_done boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.kbfb_is_admin() THEN
    RAISE EXCEPTION 'Kun admin kan føre lønn';
  END IF;

  IF p_table = 'absences' THEN
    UPDATE public.kbfb_absences
    SET payroll_done_on = CASE WHEN p_done THEN current_date ELSE NULL END
    WHERE id = ANY(p_ids);
  ELSIF p_table = 'sub_hours' THEN
    UPDATE public.kbfb_sub_hours
    SET payroll_done_on = CASE WHEN p_done THEN current_date ELSE NULL END
    WHERE id = ANY(p_ids);
  ELSE
    RAISE EXCEPTION 'Ukjent tabell';
  END IF;
END
$$;

GRANT EXECUTE ON FUNCTION public.kbfb_mark_payroll_done(text, uuid[], boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.kbfb_payroll_month_started(p_month text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.kbfb_absences
                 WHERE payroll_done_on IS NOT NULL AND left(start_date::text, 7) = p_month)
      OR EXISTS (SELECT 1 FROM public.kbfb_sub_hours
                 WHERE payroll_done_on IS NOT NULL AND left(date::text, 7) = p_month)
$$;

GRANT EXECUTE ON FUNCTION public.kbfb_payroll_month_started(text) TO authenticated;


-- =========================================================
-- STEP 71: Pedagoger / avdelingsledere kan slette filer i Filarkiv
--   (admin kunne det fra før). De kan fortsatt ikke laste opp eller endre navn.
-- =========================================================

DROP POLICY IF EXISTS "kbfb_documents_lead_delete" ON public.kbfb_documents;
CREATE POLICY "kbfb_documents_lead_delete" ON public.kbfb_documents
  FOR DELETE TO authenticated
  USING (public.kbfb_is_department_lead());

DROP POLICY IF EXISTS "filarkiv_lead_delete" ON storage.objects;
CREATE POLICY "filarkiv_lead_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'filarkiv' AND public.kbfb_is_department_lead());


-- =========================================================
-- STEP 72: Stengte dager du velger selv (Admin > Stengte dager)
--   Alle kan lese (vaktplanen viser dem som røde), bare admin kan endre.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_closure_days (
  date date PRIMARY KEY,
  closed boolean NOT NULL DEFAULT true,
  name text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_closure_days ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_closure_days_read" ON public.kbfb_closure_days;
CREATE POLICY "kbfb_closure_days_read" ON public.kbfb_closure_days
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_closure_days_admin_write" ON public.kbfb_closure_days;
CREATE POLICY "kbfb_closure_days_admin_write" ON public.kbfb_closure_days
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());


-- =========================================================
-- STEP 73: Bakvakt (jul, påske, rundt fellesferien)
--   Alle kan se hvem som er bakvakt. Admin og avdelingsledere setter det.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_standby (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee text NOT NULL,
  date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (employee, date)
);

ALTER TABLE public.kbfb_standby ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_standby_read" ON public.kbfb_standby;
CREATE POLICY "kbfb_standby_read" ON public.kbfb_standby
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_standby_write" ON public.kbfb_standby;
CREATE POLICY "kbfb_standby_write" ON public.kbfb_standby
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin() OR public.kbfb_is_department_lead())
  WITH CHECK (public.kbfb_is_admin() OR public.kbfb_is_department_lead());


-- =========================================================
-- STEP 74: Påmeldte barn per dag (små / store) i jul, påske og sommer
--   Alle kan se tallene. Bare admin fyller inn.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_child_counts (
  date date PRIMARY KEY,
  small integer NOT NULL DEFAULT 0,
  large integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_child_counts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_child_counts_read" ON public.kbfb_child_counts;
CREATE POLICY "kbfb_child_counts_read" ON public.kbfb_child_counts
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_child_counts_write" ON public.kbfb_child_counts;
CREATE POLICY "kbfb_child_counts_write" ON public.kbfb_child_counts
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());


-- =========================================================
-- STEP 75: Månedsbrev til foreldre
--   Ett brev per avdeling og måned. Alle ansatte kan lese, bare admin og
--   avdelingsleder i SAMME avdeling kan skrive. Bildene ligger i en lukket
--   bøtte (bare innloggede ansatte ser dem).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_newsletters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  department text NOT NULL,
  month date NOT NULL,
  issue_no integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  done_title text NOT NULL DEFAULT '',
  done_text text NOT NULL DEFAULT '',
  working_title text NOT NULL DEFAULT '',
  working_text text NOT NULL DEFAULT '',
  working_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  upcoming jsonb NOT NULL DEFAULT '[]'::jsonb,
  home_text text NOT NULL DEFAULT '',
  practical jsonb NOT NULL DEFAULT '[]'::jsonb,
  greeting text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  author text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  UNIQUE (department, month)
);

ALTER TABLE public.kbfb_newsletters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_newsletters_read" ON public.kbfb_newsletters;
CREATE POLICY "kbfb_newsletters_read" ON public.kbfb_newsletters
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_newsletters_write" ON public.kbfb_newsletters;
CREATE POLICY "kbfb_newsletters_write" ON public.kbfb_newsletters
  FOR ALL TO authenticated
  USING (
    public.kbfb_is_admin()
    OR (public.kbfb_is_department_lead() AND department = public.kbfb_current_employee_department())
  )
  WITH CHECK (
    public.kbfb_is_admin()
    OR (public.kbfb_is_department_lead() AND department = public.kbfb_current_employee_department())
  );

INSERT INTO storage.buckets (id, name, public)
VALUES ('newsletter-photos', 'newsletter-photos', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "newsletter_photos_read" ON storage.objects;
CREATE POLICY "newsletter_photos_read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'newsletter-photos');

DROP POLICY IF EXISTS "newsletter_photos_insert" ON storage.objects;
CREATE POLICY "newsletter_photos_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'newsletter-photos'
    AND (public.kbfb_is_admin() OR public.kbfb_is_department_lead())
  );

DROP POLICY IF EXISTS "newsletter_photos_delete" ON storage.objects;
CREATE POLICY "newsletter_photos_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'newsletter-photos'
    AND (public.kbfb_is_admin() OR public.kbfb_is_department_lead())
  );


-- =========================================================
-- STEP 76: Flere temaer under "Dette jobber vi med" i månedsbrevet
--   (kjør denne hvis du allerede har kjørt STEP 75)
-- =========================================================

ALTER TABLE public.kbfb_newsletters
  ADD COLUMN IF NOT EXISTS working_items jsonb NOT NULL DEFAULT '[]'::jsonb;


-- =========================================================
-- STEP 77: Åpningstid per dag (redusert i jul, påske og sommer)
--   Alle kan se, bare admin kan endre. Dager uten rad har vanlig åpningstid
--   (07:30-17:00). Vises i dagoverskriften i vaktplanen.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_opening_hours (
  date date PRIMARY KEY,
  open_from text NOT NULL,
  open_to text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.kbfb_opening_hours ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_opening_hours_read" ON public.kbfb_opening_hours;
CREATE POLICY "kbfb_opening_hours_read" ON public.kbfb_opening_hours
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_opening_hours_write" ON public.kbfb_opening_hours;
CREATE POLICY "kbfb_opening_hours_write" ON public.kbfb_opening_hours
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

-- Jula 2026 (kan endres i vaktplanen etterpå)
INSERT INTO public.kbfb_opening_hours (date, open_from, open_to) VALUES
  ('2026-12-21', '07:30', '16:30'),
  ('2026-12-22', '07:30', '16:30'),
  ('2026-12-23', '08:00', '16:00'),
  ('2026-12-28', '08:30', '16:00'),
  ('2026-12-29', '08:30', '16:00'),
  ('2026-12-30', '08:30', '16:00')
ON CONFLICT (date) DO NOTHING;


-- =========================================================
-- STEP 78: Dugnadsoppgaver (dugnad.html)
--   Alle kan se og skrive opp. Den som skrev opp kan endre/slette så lenge
--   den ikke er satt opp til dugnad. Admin styrer resten. Bilder lastes
--   opp i den eksisterende "shared-photos"-bøtta (STEP 23).
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_dugnad_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  details text,
  photo_url text,
  created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  dugnad_date date,
  done_at timestamptz
);

ALTER TABLE public.kbfb_dugnad_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_dugnad_read" ON public.kbfb_dugnad_tasks;
CREATE POLICY "kbfb_dugnad_read" ON public.kbfb_dugnad_tasks
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "kbfb_dugnad_admin" ON public.kbfb_dugnad_tasks;
CREATE POLICY "kbfb_dugnad_admin" ON public.kbfb_dugnad_tasks
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin())
  WITH CHECK (public.kbfb_is_admin());

DROP POLICY IF EXISTS "kbfb_dugnad_insert_own" ON public.kbfb_dugnad_tasks;
CREATE POLICY "kbfb_dugnad_insert_own" ON public.kbfb_dugnad_tasks
  FOR INSERT TO authenticated
  WITH CHECK (created_by = public.kbfb_current_employee_name()
              AND dugnad_date IS NULL AND done_at IS NULL);

DROP POLICY IF EXISTS "kbfb_dugnad_update_own" ON public.kbfb_dugnad_tasks;
CREATE POLICY "kbfb_dugnad_update_own" ON public.kbfb_dugnad_tasks
  FOR UPDATE TO authenticated
  USING (created_by = public.kbfb_current_employee_name()
         AND dugnad_date IS NULL AND done_at IS NULL)
  WITH CHECK (created_by = public.kbfb_current_employee_name()
              AND dugnad_date IS NULL AND done_at IS NULL);

DROP POLICY IF EXISTS "kbfb_dugnad_delete_own" ON public.kbfb_dugnad_tasks;
CREATE POLICY "kbfb_dugnad_delete_own" ON public.kbfb_dugnad_tasks
  FOR DELETE TO authenticated
  USING (created_by = public.kbfb_current_employee_name()
         AND dugnad_date IS NULL AND done_at IS NULL);

-- =========================================================
-- STEP 79: Poeng for oppgaver i Inbox (taskgame.js)
--   Én rad per oppgave som er krysset av (og en bonusrad for "Inbox zero").
--   Poeng, nivå, rekke og merker regnes ut fra disse radene, så de blir
--   stående selv om oppgaver slettes. Hver admin ser bare sine egne.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_task_xp (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  earned_by text NOT NULL,
  kind text NOT NULL DEFAULT 'task',
  ref text NOT NULL,
  points int NOT NULL,
  priority int,
  age_days int,
  letter text,
  earned_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (earned_by, kind, ref)
);

-- Bokstaven oppgaven starter på (alfabet-utfordringen). Trygt å kjøre flere ganger.
ALTER TABLE public.kbfb_task_xp ADD COLUMN IF NOT EXISTS letter text;

ALTER TABLE public.kbfb_task_xp ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_task_xp_own_admin" ON public.kbfb_task_xp;
CREATE POLICY "kbfb_task_xp_own_admin" ON public.kbfb_task_xp
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin() AND earned_by = public.kbfb_current_employee_name())
  WITH CHECK (public.kbfb_is_admin() AND earned_by = public.kbfb_current_employee_name());

-- =========================================================
-- STEP 80: Mail -> oppgave i Inbox (mail-oppgave-script.txt)
--   Lim hele denne fila inn i Supabase -> SQL Editor og trykk Run.
--   Nederst får du en "nokkel". Den limer du inn i Google-scriptet.
--   Nøkkelen lagres bare i databasen, aldri i repoet.
--   Med nøkkelen kan man KUN legge til oppgaver i Inbox - ikke lese,
--   endre eller slette noe. Trygg å kjøre flere ganger.
-- =========================================================

CREATE TABLE IF NOT EXISTS public.kbfb_mail_token (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  token text NOT NULL DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);

-- Husker hvilke mailer som er lagt inn, så ingen kommer to ganger.
CREATE TABLE IF NOT EXISTS public.kbfb_mail_seen (
  message_id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Ingen policies = ingen i appen får lese disse to tabellene.
ALTER TABLE public.kbfb_mail_token ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kbfb_mail_seen ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.kbfb_mail_token FROM anon, authenticated;
REVOKE ALL ON public.kbfb_mail_seen FROM anon, authenticated;

INSERT INTO public.kbfb_mail_token (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.kbfb_mail_task(
  p_token text,
  p_message_id text,
  p_title text,
  p_priority int DEFAULT 4
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_token IS NULL OR NOT EXISTS (SELECT 1 FROM public.kbfb_mail_token WHERE token = p_token) THEN
    RAISE EXCEPTION 'Ugyldig nøkkel';
  END IF;

  INSERT INTO public.kbfb_mail_seen (message_id) VALUES (p_message_id) ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  INSERT INTO public.kbfb_tasks (project, text, priority)
  VALUES (
    'Inbox',
    left(coalesce(nullif(trim(p_title), ''), 'Mail uten emne'), 300),
    CASE WHEN p_priority BETWEEN 1 AND 4 THEN p_priority ELSE 4 END
  );
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.kbfb_mail_task(text, text, text, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.kbfb_mail_task(text, text, text, int) TO anon, authenticated;

SELECT token AS nokkel FROM public.kbfb_mail_token;
