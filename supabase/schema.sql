-- Run this once in Supabase → SQL Editor.
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  message text not null check (char_length(message) between 1 and 500),
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists wishes_created_at_idx on public.wishes (created_at desc);

-- Lock the table down: only the server (service-role key) can read/write.
alter table public.wishes enable row level security;
