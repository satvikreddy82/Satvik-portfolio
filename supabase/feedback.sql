-- FEEDBACK DATABASE: run once in a new Supabase project's SQL Editor.
-- Store the message, random identifier, and submission timestamp.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(btrim(message)) between 1 and 1500),
  created_at timestamptz not null default now()
);

-- Protect messages from public and authenticated browser users.
alter table public.feedback enable row level security;
revoke all on table public.feedback from public, anon, authenticated;
grant insert on table public.feedback to service_role;

-- No public read policy or GET endpoint is needed.
-- View submissions in your Supabase dashboard as the project owner.
