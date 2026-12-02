"use client";

import { useState } from "react";
import { useReminders } from "@/hooks/useReminders";
import { useReminderNotifications } from "@/hooks/useReminderNotifications";
import { ReminderBanner } from "./ReminderBanner";

export function ReminderBannerWrapper() {
  const { reminders, todayReminders, overdueReminders } = useReminders();
  useReminderNotifications(reminders);
  // Closing the banner only hides it until the next page load; reminders are
  // dismissed one at a time on the Reminders page, never from here.
  const [hidden, setHidden] = useState(false);

  const count = todayReminders.length + overdueReminders.length;
  if (count === 0 || hidden) return null;

  return (
    <ReminderBanner
      count={count}
      overdueCount={overdueReminders.length}
      onClose={() => setHidden(true)}
    />
  );
}
