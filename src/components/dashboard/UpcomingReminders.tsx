import Link from "next/link";
import { Reminder } from "@/lib/types";
import { formatDate, isSameDay, isOverdue, cn } from "@/lib/utils";
import { Bell, AlertCircle } from "lucide-react";

interface Props {
  reminders: Reminder[];
}

export function UpcomingReminders({ reminders }: Props) {
  if (reminders.length === 0) {
    return <p className="text-sm text-gray-400 dark:text-slate-500 py-4">No upcoming reminders.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {reminders.map((r) => {
        const overdue = isOverdue(r.dueDate) && !isSameDay(r.dueDate);
        const today = isSameDay(r.dueDate);
        return (
          <div
            key={r.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-lg border text-sm",
              overdue
                ? "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900"
                : today
                ? "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900"
                : "bg-gray-50 dark:bg-slate-700 border-gray-100 dark:border-slate-600"
            )}
          >
            {overdue ? (
              <AlertCircle size={15} className="text-red-500 shrink-0" />
            ) : (
              <Bell size={15} className={cn("shrink-0", today ? "text-amber-500" : "text-gray-400 dark:text-slate-500")} />
            )}
            <span className="flex-1 font-medium text-gray-800 dark:text-slate-200 truncate">{r.title}</span>
            <span
              className={cn(
                "text-xs shrink-0",
                overdue ? "text-red-500" : today ? "text-amber-600" : "text-gray-400 dark:text-slate-500"
              )}
            >
              {today ? "Today" : overdue ? "Overdue" : formatDate(r.dueDate)}
            </span>
          </div>
        );
      })}
      <Link href="/reminders" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline text-right mt-1">
        View all reminders →
      </Link>
    </div>
  );
}
