-- Database schema for Job Tracker (Supabase / PostgreSQL)
-- Run this first in the Supabase SQL Editor, then run policies.sql.
-- Every table belongs to a user via user_id -> auth.users(id).

-- Job applications
create table public.applications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id),
  company       text not null,
  role          text not null,
  date_applied  date not null,
  status        text not null default 'Applied/Waiting',
  salary_min    integer,
  salary_max    integer,
  job_url       text,
  contact_name  text,
  contact_email text,
  notes         text not null default '',
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- Notes
create table public.notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id),
  title      text not null,
  content    text not null default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- One global scratchpad note per user
create table public.global_notes (
  user_id    uuid primary key references auth.users(id),
  content    text not null default '',
  updated_at timestamptz default now()
);

-- Plans with checklist sections (stored as JSON)
create table public.plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id),
  title       text not null,
  description text,
  sections    jsonb not null default '[]'::jsonb,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Reminders, optionally linked to an application
create table public.reminders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id),
  application_id uuid references public.applications(id) on delete set null,
  title          text not null,
  due_date       date not null,
  status         text not null default 'pending',
  snooze_until   date,
  created_at     timestamptz default now()
);
