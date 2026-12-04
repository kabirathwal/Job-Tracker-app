// Row shapes returned by Supabase for each table, matching schema.sql.
// Dates and timestamps arrive as ISO strings; nullable columns arrive as null.

export interface ApplicationRow {
  id: string;
  user_id: string;
  company: string;
  role: string;
  date_applied: string;
  status: string;
  salary_min: number | null;
  salary_max: number | null;
  job_url: string | null;
  contact_name: string | null;
  contact_email: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface NoteRow {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface PlanRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  sections: unknown;
  created_at: string;
  updated_at: string;
}

export interface ReminderRow {
  id: string;
  user_id: string;
  application_id: string | null;
  title: string;
  due_date: string;
  status: string;
  snooze_until: string | null;
  created_at: string;
}
