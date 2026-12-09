-- Eventora — Supabase schema.
-- Run once in the Supabase SQL Editor (Dashboard -> SQL Editor -> New
-- query, paste this file, Run). Safe to run once on a fresh project; it
-- creates the tables, turns on row level security, and adds the policies.
-- It uses gen_random_uuid(), which is built into PostgreSQL 13+ (Supabase
-- runs 15+), so no extension needs enabling.
--
-- Tables:
--   profiles — one row per student, keyed by their auth user id.
--   plans    — saved day plans; the whole plan is the `payload` JSON,
--              with `name` / `plan_date` as queryable columns.
--   events   — approved events for the feed. The app does not read this
--              table yet (events still come from the local list, which is
--              empty until the owner adds them); it exists so the future
--              submit flow can insert events for manual approval.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  college text not null,
  branch text not null,
  interests text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  plan_date date not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  college text not null,
  type text not null,
  date date not null,
  start_time text not null,
  end_time text,
  venue text not null,
  area text not null,
  brief text not null,
  description text not null default '',
  schedule jsonb not null default '[]'::jsonb,
  benefits text[] not null default '{}',
  fee_inr integer not null default 0,
  fee_label text not null default 'Free',
  ticket_url text,
  contact text not null default '',
  tags text[] not null default '{}',
  benefit_score integer not null default 3,
  has_poster boolean not null default false,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Row level security on all three tables.
alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.events enable row level security;

-- Profiles: each student reads, creates and updates only their own row.
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Plans: each student creates, reads, updates and deletes only their own.
drop policy if exists "Users can view their own plans" on public.plans;
create policy "Users can view their own plans"
  on public.plans for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own plans" on public.plans;
create policy "Users can create their own plans"
  on public.plans for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own plans" on public.plans;
create policy "Users can update their own plans"
  on public.plans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own plans" on public.plans;
create policy "Users can delete their own plans"
  on public.plans for delete
  using (auth.uid() = user_id);

-- Events: anyone can read approved events; signed-in users can submit new
-- ones (they land as status 'pending' and stay invisible until someone
-- approves them by hand — approval stays manual, there is no public
-- update or delete policy here).
drop policy if exists "Anyone can view approved events" on public.events;
create policy "Anyone can view approved events"
  on public.events for select
  using (status = 'approved');

drop policy if exists "Signed-in users can submit events" on public.events;
create policy "Signed-in users can submit events"
  on public.events for insert
  to authenticated
  with check (true);
