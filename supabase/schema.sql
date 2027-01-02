-- Student Schedule Tracker database schema
-- Run this script in Supabase SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  code text not null,
  instructor text,
  room text,
  color text default 'blue',
  created_at timestamptz not null default now()
);

create table if not exists public.class_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  day text not null check (day in ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  start_time time not null,
  end_time time not null,
  room text,
  created_at timestamptz not null default now(),
  constraint valid_class_time check (end_time > start_time)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null,
  due_date date not null,
  priority text not null default 'Medium' check (priority in ('Low','Medium','High')),
  status text not null default 'Pending' check (status in ('Pending','In Progress','Completed')),
  notes text,
  created_at timestamptz not null default now()
);

alter table public.subjects enable row level security;
alter table public.class_schedules enable row level security;
alter table public.assignments enable row level security;

create policy "Users manage their own subjects" on public.subjects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own class schedules" on public.class_schedules
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own assignments" on public.assignments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists subjects_user_id_idx on public.subjects(user_id);
create index if not exists class_schedules_user_id_idx on public.class_schedules(user_id);
create index if not exists assignments_user_id_idx on public.assignments(user_id);
create index if not exists assignments_due_date_idx on public.assignments(due_date);
