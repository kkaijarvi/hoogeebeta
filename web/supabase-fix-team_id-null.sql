-- Korjaus: salli team_id = null (seuran etusivun sisältö).
-- Aja tämä Supabasen SQL Editorissa.

-- 1. Poista primary key (se vaatii team_id NOT NULL)
ALTER TABLE public.landing_content DROP CONSTRAINT IF EXISTS landing_content_pkey;

-- 2. Varmista että team_id sallii null
ALTER TABLE public.landing_content ALTER COLUMN team_id DROP NOT NULL;

-- 3. Yksilöllisyys: yksi rivi per (id, team_id), null = seuran sisältö
CREATE UNIQUE INDEX IF NOT EXISTS landing_content_id_team_id_key
ON public.landing_content (id, COALESCE(team_id, ''));
