"use client";

import Link from "next/link";
import { Bell, X } from "lucide-react";

interface ReminderBannerProps {
  count: number;
  overdueCount: number;
  onDismissAll: () => void;
}

export function ReminderBanner({ count, overdueCount, onDismissAll }: ReminderBannerProps) {
  return (
    <div className="bg-amber-50 dark:bg-amber-900/30 border-b border-amber-200 dark:border-amber-800 px-4 md:px-8 py-2 flex items-center gap-3">
      <Bell size={16} className="text-amber-600 dark:text-amber-400 shrink-0" />
      <p className="text-sm text-amber-800 dark:text-amber-300 flex-1">
        You have{" "}
        <Link href="/reminders" className="font-semibold underline underline-offset-2">
          {count} reminder{count !== 1 ? "s" : ""}
        </Link>{" "}
        {overdueCount > 0 && `(${overdueCount} overdue) `}
        due today.
      </p>
      <button
        onClick={onDismissAll}
        className="text-amber-600 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-200 rounded p-0.5"
        aria-label="Dismiss all"
      >
        <X size={16} />
      </button>
    </div>
  );
}
