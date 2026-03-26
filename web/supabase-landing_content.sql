-- Aja tämä Supabasen SQL Editorissa (kerran per projekti).
-- Luo taulu ja poistaa RLS:n kehitystä varten.

create table if not exists public.landing_content (
  id text not null,
  team_id text null,
  value text not null,
  inserted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (id, team_id)
);

alter table public.landing_content disable row level security;
