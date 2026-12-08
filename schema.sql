-- Database schema for Job Tracker (Supabase / PostgreSQL 15 or newer)
-- New project: run this first in the Supabase SQL Editor, then run policies.sql.
-- Existing project created before Dec 2026: run migrations/001_hardening.sql, then policies.sql.
-- Every table belongs to a user via user_id -> auth.users(id); deleting the user deletes their rows.

-- Job applications
create table public.applications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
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
  updated_at    timestamptz default now(),
  -- Lets reminders reference (application, owner) so a reminder can't point at another user's application.
  constraint applications_id_user_id_key unique (id, user_id),
  constraint applications_status_check
    check (status in ('Applied/Waiting', 'Phone Screen', 'Interview', 'Offer', 'Rejected', 'Ghosted')),
  constraint applications_salary_check
    check ((salary_min is null or salary_min >= 0)
           and (salary_max is null or salary_max >= 0)
           and (salary_min is null or salary_max is null or salary_min <= salary_max)),
  -- Job URLs must be http(s); blocks javascript: and other unsafe schemes at the database level.
  constraint job_url_http_only
    check (job_url is null or job_url = '' or job_url ~* '^https?://')
);

-- Notes
create table public.notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  title      text not null,
  content    text not null default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- One global scratchpad note per user
create table public.global_notes (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  content    text not null default '',
  updated_at timestamptz default now()
);

-- Plans with checklist sections (stored as JSON)
create table public.plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null,
  description text,
  sections    jsonb not null default '[]'::jsonb,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Reminders, optionally linked to one of the same user's applications
create table public.reminders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  application_id uuid,
  title          text not null,
  due_date       date not null,
  status         text not null default 'pending',
  snooze_until   date,
  created_at     timestamptz default now(),
  constraint reminders_status_check check (status in ('pending', 'dismissed', 'snoozed')),
  -- Composite key: the application must belong to the reminder's owner. Foreign key checks
  -- bypass RLS, so a plain application_id reference wouldn't enforce that.
  -- Deleting the application clears only application_id (PostgreSQL 15+ column list).
  constraint reminders_application_fkey foreign key (application_id, user_id)
    references public.applications (id, user_id) on delete set null (application_id)
);

-- Indexes for the per-user queries and the RLS filter on user_id
create index applications_user_id_idx on public.applications (user_id);
create index notes_user_id_idx on public.notes (user_id);
create index plans_user_id_idx on public.plans (user_id);
create index reminders_user_id_idx on public.reminders (user_id);
create index reminders_application_id_idx on public.reminders (application_id, user_id);
