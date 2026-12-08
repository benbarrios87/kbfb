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
