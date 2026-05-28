"use client";

import { Reminder } from "@/lib/types";
import { formatDate, isSameDay, isOverdue, cn } from "@/lib/utils";
import { Bell, AlertCircle, Check, Clock, Trash2 } from "lucide-react";

interface ReminderItemProps {
  reminder: Reminder;
  onDismiss: () => void;
  onSnooze: (days: number) => void;
  onDelete: () => void;
}

export function ReminderItem({ reminder, onDismiss, onSnooze, onDelete }: ReminderItemProps) {
  const overdue = isOverdue(reminder.dueDate) && !isSameDay(reminder.dueDate);
  const today = isSameDay(reminder.dueDate);

  return (
    <div
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border text-sm",
        overdue
          ? "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900"
          : today
          ? "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900"
          : "bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700"
      )}
    >
      {overdue ? (
        <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
      ) : (
        <Bell size={16} className={cn("shrink-0 mt-0.5", today ? "text-amber-500" : "text-gray-400 dark:text-slate-500")} />
      )}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-800 dark:text-slate-200 truncate">{reminder.title}</p>
        <p className={cn("text-xs mt-0.5", overdue ? "text-red-500" : today ? "text-amber-600" : "text-gray-400 dark:text-slate-500")}>
          {today ? "Due today" : overdue ? `Overdue — ${formatDate(reminder.dueDate)}` : formatDate(reminder.dueDate)}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onDismiss}
          className="p-1.5 rounded text-gray-400 dark:text-slate-500 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 transition-colors"
          title="Mark done"
          aria-label="Dismiss reminder"
        >
          <Check size={14} />
        </button>
        <button
          onClick={() => onSnooze(1)}
          className="p-1.5 rounded text-gray-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
          title="Snooze 1 day"
          aria-label="Snooze 1 day"
        >
          <Clock size={14} />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded text-gray-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
          aria-label="Delete reminder"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
