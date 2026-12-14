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
  earned_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (earned_by, kind, ref)
);

ALTER TABLE public.kbfb_task_xp ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "kbfb_task_xp_own_admin" ON public.kbfb_task_xp;
CREATE POLICY "kbfb_task_xp_own_admin" ON public.kbfb_task_xp
  FOR ALL TO authenticated
  USING (public.kbfb_is_admin() AND earned_by = public.kbfb_current_employee_name())
  WITH CHECK (public.kbfb_is_admin() AND earned_by = public.kbfb_current_employee_name());
