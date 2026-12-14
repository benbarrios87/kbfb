-- Alfabet-utfordringen: lagrer bokstaven hver oppgave starter på.
-- Kjør denne etter taskgame.sql (STEP 79). Trygt å kjøre flere ganger.
ALTER TABLE public.kbfb_task_xp ADD COLUMN IF NOT EXISTS letter text;
