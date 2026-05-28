"use client";

import { useReminders } from "@/hooks/useReminders";
import { useReminderNotifications } from "@/hooks/useReminderNotifications";
import { ReminderBanner } from "./ReminderBanner";

export function ReminderBannerWrapper() {
  const { reminders, todayReminders, overdueReminders, dismissReminder } = useReminders();
  useReminderNotifications(reminders);

  const count = todayReminders.length + overdueReminders.length;
  if (count === 0) return null;

  return (
    <ReminderBanner
      count={count}
      overdueCount={overdueReminders.length}
      onDismissAll={() => {
        [...todayReminders, ...overdueReminders].forEach((r) => dismissReminder(r.id));
      }}
    />
  );
}
