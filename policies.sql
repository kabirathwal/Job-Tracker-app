-- Row Level Security for Job Tracker (Supabase / PostgreSQL)
-- Every table is locked to its owner: a signed-in user can only read and change
-- rows where user_id matches their own auth ID. With RLS on, any action without
-- a policy is denied (e.g. global_notes has no DELETE policy, so deletes are blocked).

-- applications
alter table public.applications enable row level security;
create policy applications_select on public.applications for select using (auth.uid() = user_id);
create policy applications_insert on public.applications for insert with check (auth.uid() = user_id);
create policy applications_update on public.applications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy applications_delete on public.applications for delete using (auth.uid() = user_id);

-- notes
alter table public.notes enable row level security;
create policy notes_select on public.notes for select using (auth.uid() = user_id);
create policy notes_insert on public.notes for insert with check (auth.uid() = user_id);
create policy notes_update on public.notes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy notes_delete on public.notes for delete using (auth.uid() = user_id);

-- global_notes (one note per user; no delete policy, so deletes are denied)
alter table public.global_notes enable row level security;
create policy global_notes_select on public.global_notes for select using (auth.uid() = user_id);
create policy global_notes_insert on public.global_notes for insert with check (auth.uid() = user_id);
create policy global_notes_update on public.global_notes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- plans
alter table public.plans enable row level security;
create policy plans_select on public.plans for select using (auth.uid() = user_id);
create policy plans_insert on public.plans for insert with check (auth.uid() = user_id);
create policy plans_update on public.plans for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy plans_delete on public.plans for delete using (auth.uid() = user_id);

-- reminders
alter table public.reminders enable row level security;
create policy reminders_select on public.reminders for select using (auth.uid() = user_id);
create policy reminders_insert on public.reminders for insert with check (auth.uid() = user_id);
create policy reminders_update on public.reminders for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy reminders_delete on public.reminders for delete using (auth.uid() = user_id);

-- Constraints
-- Job URLs must be http(s); blocks javascript: and other unsafe schemes at the database level.
alter table public.applications
  add constraint job_url_http_only
  check (job_url is null or job_url = '' or job_url ~* '^https?://');
