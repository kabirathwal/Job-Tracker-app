export type ApplicationStatus =
  | "Applied/Waiting"
  | "Phone Screen"
  | "Interview"
  | "Offer"
  | "Rejected"
  | "Ghosted";

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  dateApplied: string;
  status: ApplicationStatus;
  salaryMin?: number;
  salaryMax?: number;
  jobUrl?: string;
  contactName?: string;
  contactEmail?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type ReminderStatus = "pending" | "dismissed" | "snoozed";

export interface Reminder {
  id: string;
  applicationId?: string;
  title: string;
  dueDate: string;
  status: ReminderStatus;
  snoozeUntil?: string;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface PlanSection {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface Plan {
  id: string;
  title: string;
  description?: string;
  sections: PlanSection[];
  createdAt: string;
  updatedAt: string;
}
