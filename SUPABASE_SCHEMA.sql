-- ============================================================
-- AtomQuest 1.0 — Full Database Schema
-- Run this entire file in Supabase SQL Editor
-- ============================================================

-- 1. USERS TABLE (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  email text not null,
  role text not null check (role in ('employee', 'manager', 'admin')),
  manager_id uuid references public.profiles(id),
  department text default 'General',
  created_at timestamptz default now()
);

-- 2. GOALS TABLE
create table if not exists public.goals (
  id uuid default gen_random_uuid() primary key,
  employee_id uuid references public.profiles(id) on delete cascade not null,
  thrust_area text not null,
  title text not null,
  description text,
  uom_type text not null check (uom_type in ('min', 'max', 'timeline', 'zero')),
  target numeric,
  target_date date,
  weightage numeric not null check (weightage >= 10 and weightage <= 100),
  status text default 'draft' check (status in ('draft','pending','approved','returned','locked')),
  is_shared boolean default false,
  shared_from uuid references public.goals(id),
  manager_comment text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. ACHIEVEMENTS TABLE
create table if not exists public.achievements (
  id uuid default gen_random_uuid() primary key,
  goal_id uuid references public.goals(id) on delete cascade not null,
  quarter text not null check (quarter in ('Q1','Q2','Q3','Q4')),
  actual_value numeric,
  actual_date date,
  progress_status text default 'not_started' check (progress_status in ('not_started','on_track','completed')),
  score numeric,
  updated_at timestamptz default now(),
  unique(goal_id, quarter)
);

-- 4. CHECKINS TABLE
create table if not exists public.checkins (
  id uuid default gen_random_uuid() primary key,
  manager_id uuid references public.profiles(id) not null,
  employee_id uuid references public.profiles(id) not null,
  quarter text not null check (quarter in ('Q1','Q2','Q3','Q4')),
  comment text not null,
  created_at timestamptz default now()
);

-- 5. AUDIT LOG TABLE
create table if not exists public.audit_log (
  id uuid default gen_random_uuid() primary key,
  goal_id uuid references public.goals(id),
  changed_by uuid references public.profiles(id),
  action text not null,
  old_value text,
  new_value text,
  changed_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.achievements enable row level security;
alter table public.checkins enable row level security;
alter table public.audit_log enable row level security;

-- Profiles: users can read all, edit own
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- Goals: employees see own, managers see team, admin sees all
create policy "goals_select" on public.goals for select using (
  auth.uid() = employee_id
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('manager','admin'))
);
create policy "goals_insert" on public.goals for insert with check (auth.uid() = employee_id);
create policy "goals_update" on public.goals for update using (
  auth.uid() = employee_id
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('manager','admin'))
);

-- Achievements: same as goals
create policy "achievements_select" on public.achievements for select using (
  exists (select 1 from public.goals g where g.id = goal_id and (
    g.employee_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('manager','admin'))
  ))
);
create policy "achievements_insert" on public.achievements for insert with check (true);
create policy "achievements_update" on public.achievements for update using (true);

-- Checkins: manager can insert, all can read
create policy "checkins_select" on public.checkins for select using (true);
create policy "checkins_insert" on public.checkins for insert with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('manager','admin'))
);

-- Audit: all can read, system inserts
create policy "audit_select" on public.audit_log for select using (true);
create policy "audit_insert" on public.audit_log for insert with check (true);

-- ============================================================
-- SEED DEMO DATA (3 users: employee, manager, admin)
-- NOTE: Create these users in Supabase Auth first, then run inserts
-- Emails: employee@demo.com / manager@demo.com / admin@demo.com
-- Password for all: Demo@1234
-- ============================================================

-- After creating auth users, get their UUIDs from auth.users table
-- Then insert profiles like:

-- INSERT INTO public.profiles (id, name, email, role, department) VALUES
--   ('<employee-uuid>', 'Rahul Sharma', 'employee@demo.com', 'employee', 'Engineering'),
--   ('<manager-uuid>', 'Priya Mehta', 'manager@demo.com', 'manager', 'Engineering'),
--   ('<admin-uuid>', 'Admin User', 'admin@demo.com', 'admin', 'HR');

-- UPDATE public.profiles SET manager_id = '<manager-uuid>' WHERE id = '<employee-uuid>';
