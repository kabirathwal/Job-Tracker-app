-- Row Level Security for Job Tracker (Supabase / PostgreSQL)
-- Every table is locked to its owner: a signed-in user can only read and change
-- rows where user_id matches their own auth ID. With RLS on, any action without
-- a policy is denied: signed-out (anon) requests get nothing, and global_notes has
-- no DELETE policy, so deletes there are blocked.
-- (select auth.uid()) is evaluated once per query instead of once per row.
-- Safe to run again: each policy is dropped and recreated.

-- applications
alter table public.applications enable row level security;
drop policy if exists applications_select on public.applications;
drop policy if exists applications_insert on public.applications;
drop policy if exists applications_update on public.applications;
drop policy if exists applications_delete on public.applications;
create policy applications_select on public.applications for select to authenticated using ((select auth.uid()) = user_id);
create policy applications_insert on public.applications for insert to authenticated with check ((select auth.uid()) = user_id);
create policy applications_update on public.applications for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy applications_delete on public.applications for delete to authenticated using ((select auth.uid()) = user_id);

-- notes
alter table public.notes enable row level security;
drop policy if exists notes_select on public.notes;
drop policy if exists notes_insert on public.notes;
drop policy if exists notes_update on public.notes;
drop policy if exists notes_delete on public.notes;
create policy notes_select on public.notes for select to authenticated using ((select auth.uid()) = user_id);
create policy notes_insert on public.notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy notes_update on public.notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy notes_delete on public.notes for delete to authenticated using ((select auth.uid()) = user_id);

-- global_notes (one note per user; no delete policy, so deletes are denied)
alter table public.global_notes enable row level security;
drop policy if exists global_notes_select on public.global_notes;
drop policy if exists global_notes_insert on public.global_notes;
drop policy if exists global_notes_update on public.global_notes;
create policy global_notes_select on public.global_notes for select to authenticated using ((select auth.uid()) = user_id);
create policy global_notes_insert on public.global_notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy global_notes_update on public.global_notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- plans
alter table public.plans enable row level security;
drop policy if exists plans_select on public.plans;
drop policy if exists plans_insert on public.plans;
drop policy if exists plans_update on public.plans;
drop policy if exists plans_delete on public.plans;
create policy plans_select on public.plans for select to authenticated using ((select auth.uid()) = user_id);
create policy plans_insert on public.plans for insert to authenticated with check ((select auth.uid()) = user_id);
create policy plans_update on public.plans for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy plans_delete on public.plans for delete to authenticated using ((select auth.uid()) = user_id);

-- reminders
alter table public.reminders enable row level security;
drop policy if exists reminders_select on public.reminders;
drop policy if exists reminders_insert on public.reminders;
drop policy if exists reminders_update on public.reminders;
drop policy if exists reminders_delete on public.reminders;
create policy reminders_select on public.reminders for select to authenticated using ((select auth.uid()) = user_id);
create policy reminders_insert on public.reminders for insert to authenticated with check ((select auth.uid()) = user_id);
create policy reminders_update on public.reminders for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy reminders_delete on public.reminders for delete to authenticated using ((select auth.uid()) = user_id);
