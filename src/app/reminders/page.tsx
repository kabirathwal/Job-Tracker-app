"use client";

import { useState } from "react";
import { Plus, Bell } from "lucide-react";
import toast from "react-hot-toast";
import { useReminders } from "@/hooks/useReminders";
import { useNotificationPermission, requestNotificationPermission } from "@/hooks/useReminderNotifications";
import { ReminderForm } from "@/components/reminders/ReminderForm";
import { ReminderItem } from "@/components/reminders/ReminderItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reminder } from "@/lib/types";

function Section({ title, reminders, onDismiss, onSnooze, onDelete, color }: {
  title: string;
  reminders: Reminder[];
  onDismiss: (id: string) => void;
  onSnooze: (id: string, days: number) => void;
  onDelete: (id: string) => void;
  color: string;
}) {
  if (reminders.length === 0) return null;
  return (
    <div className="mb-6">
      <h2 className={`text-xs font-bold uppercase tracking-widest mb-3 ${color}`}>{title}</h2>
      <div className="flex flex-col gap-2">
        {reminders.map((r) => (
          <ReminderItem
            key={r.id}
            reminder={r}
            onDismiss={() => onDismiss(r.id)}
            onSnooze={(days) => onSnooze(r.id, days)}
            onDelete={() => onDelete(r.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default function RemindersPage() {
  const { overdueReminders, todayReminders, upcomingReminders, activeReminders, addReminder, dismissReminder, snoozeReminder, deleteReminder } = useReminders();
  const [formOpen, setFormOpen] = useState(false);
  const permission = useNotificationPermission();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Reminders</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{activeReminders.length} active reminder{activeReminders.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-200 transition-all"
        >
          <Plus size={16} /> Add Reminder
        </button>
      </div>

      {activeReminders.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <EmptyState
            icon={Bell}
            title="No reminders"
            description="Set reminders to follow up on applications or plan your next steps"
            action={
              <button
                onClick={() => setFormOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold rounded-xl"
              >
                <Plus size={16} /> Add Reminder
              </button>
            }
          />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <Section title="Overdue" reminders={overdueReminders} onDismiss={dismissReminder} onSnooze={snoozeReminder} onDelete={deleteReminder} color="text-red-600" />
          <Section title="Due Today" reminders={todayReminders} onDismiss={dismissReminder} onSnooze={snoozeReminder} onDelete={deleteReminder} color="text-amber-600" />
          <Section title="Upcoming" reminders={upcomingReminders} onDismiss={dismissReminder} onSnooze={snoozeReminder} onDelete={deleteReminder} color="text-slate-500" />
        </div>
      )}

      <div className="mt-4 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          <span className="font-medium text-slate-500 dark:text-slate-400">Note:</span> Reminders appear here whenever the app is open. Keep a tab open for browser notifications.
          {permission === "denied" && " Notifications are blocked for this site in your browser settings."}
        </p>
        {permission === "default" && (
          <button
            onClick={requestNotificationPermission}
            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <Bell size={12} /> Turn on browser notifications
          </button>
        )}
      </div>

      <ReminderForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => { addReminder(data); toast.success("Reminder added!"); setFormOpen(false); }}
      />
    </div>
  );
}
