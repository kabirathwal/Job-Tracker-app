import { ApplicationStatus } from "./types";

export const STORAGE_KEYS = {
  APPLICATIONS: "jst_applications",
  NOTES: "jst_notes",
  REMINDERS: "jst_reminders",
  PLANS: "jst_plans",
  GLOBAL_NOTE: "jst_global_note",
  PREFERENCES: "jst_prefs",
} as const;

export const STATUS_ORDER: ApplicationStatus[] = [
  "Applied/Waiting",
  "Phone Screen",
  "Interview",
  "Offer",
  "Rejected",
  "Ghosted",
];

export const STATUS_COLORS: Record<
  ApplicationStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  "Applied/Waiting": {
    bg: "bg-blue-100 dark:bg-blue-900/40",
    text: "text-blue-700 dark:text-blue-300",
    dot: "bg-blue-500",
    border: "border-blue-200 dark:border-blue-800",
  },
  "Phone Screen": {
    bg: "bg-purple-100 dark:bg-purple-900/40",
    text: "text-purple-700 dark:text-purple-300",
    dot: "bg-purple-500",
    border: "border-purple-200 dark:border-purple-800",
  },
  Interview: {
    bg: "bg-amber-100 dark:bg-amber-900/40",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    border: "border-amber-200 dark:border-amber-800",
  },
  Offer: {
    bg: "bg-green-100 dark:bg-green-900/40",
    text: "text-green-700 dark:text-green-300",
    dot: "bg-green-500",
    border: "border-green-200 dark:border-green-800",
  },
  Rejected: {
    bg: "bg-red-100 dark:bg-red-900/40",
    text: "text-red-700 dark:text-red-300",
    dot: "bg-red-500",
    border: "border-red-200 dark:border-red-800",
  },
  Ghosted: {
    bg: "bg-gray-100 dark:bg-gray-800",
    text: "text-gray-500 dark:text-gray-400",
    dot: "bg-gray-400",
    border: "border-gray-200 dark:border-gray-700",
  },
};

export const STATUS_COLUMN_COLORS: Record<ApplicationStatus, string> = {
  "Applied/Waiting": "border-t-blue-500",
  "Phone Screen": "border-t-purple-500",
  Interview: "border-t-amber-500",
  Offer: "border-t-green-500",
  Rejected: "border-t-red-500",
  Ghosted: "border-t-gray-400",
};
