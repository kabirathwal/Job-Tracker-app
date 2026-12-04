-- Brings a database created from the original schema.sql (before Dec 2026) up to the current one.
-- Run in the Supabase SQL Editor, then run policies.sql. Requires PostgreSQL 15 or newer.
-- Runs in one transaction: if any existing row breaks a new constraint, nothing changes
-- and the error names the constraint. Safe to run again.

begin;

-- Deleting a user deletes their rows (previously the delete was blocked).
alter table public.applications drop constraint if exists applications_user_id_fkey,
  add constraint applications_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.notes drop constraint if exists notes_user_id_fkey,
  add constraint notes_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.global_notes drop constraint if exists global_notes_user_id_fkey,
  add constraint global_notes_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.plans drop constraint if exists plans_user_id_fkey,
  add constraint plans_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.reminders drop constraint if exists reminders_user_id_fkey,
  add constraint reminders_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;

-- Allowed values
alter table public.applications drop constraint if exists applications_status_check,
  add constraint applications_status_check
    check (status in ('Applied/Waiting', 'Phone Screen', 'Interview', 'Offer', 'Rejected', 'Ghosted'));
alter table public.applications drop constraint if exists applications_salary_check,
  add constraint applications_salary_check
    check ((salary_min is null or salary_min >= 0)
           and (salary_max is null or salary_max >= 0)
           and (salary_min is null or salary_max is null or salary_min <= salary_max));
alter table public.reminders drop constraint if exists reminders_status_check,
  add constraint reminders_status_check check (status in ('pending', 'dismissed', 'snoozed'));

-- A reminder can only link to one of its owner's applications.
-- The old single-column key let a reminder reference any application, because foreign key checks bypass RLS.
alter table public.reminders drop constraint if exists reminders_application_id_fkey;
alter table public.reminders drop constraint if exists reminders_application_fkey;
alter table public.applications drop constraint if exists applications_id_user_id_key,
  add constraint applications_id_user_id_key unique (id, user_id);
alter table public.reminders
  add constraint reminders_application_fkey foreign key (application_id, user_id)
    references public.applications (id, user_id) on delete set null (application_id);

-- Indexes
create index if not exists applications_user_id_idx on public.applications (user_id);
create index if not exists notes_user_id_idx on public.notes (user_id);
create index if not exists plans_user_id_idx on public.plans (user_id);
create index if not exists reminders_user_id_idx on public.reminders (user_id);
create index if not exists reminders_application_id_idx on public.reminders (application_id, user_id);

commit;
