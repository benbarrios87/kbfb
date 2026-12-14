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
