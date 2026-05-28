"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { addDays, format } from "date-fns";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { Reminder, ReminderStatus } from "@/lib/types";
import { isSameDay, isOverdue } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): Reminder {
  return {
    id: row.id,
    applicationId: row.application_id ?? undefined,
    title: row.title,
    dueDate: row.due_date,
    status: row.status as ReminderStatus,
    snoozeUntil: row.snooze_until ?? undefined,
    createdAt: row.created_at,
  };
}

export function useReminders() {
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!userId) { setReminders([]); return; }
    supabase
      .from("reminders")
      .select("*")
      .order("due_date", { ascending: true })
      .then(({ data, error }) => {
        if (error) { console.error(error); toast.error("Failed to load reminders"); return; }
        setReminders((data ?? []).map(mapRow));
      });
  }, [loading, userId]);

  const addReminder = useCallback(
    async (data: Omit<Reminder, "id" | "createdAt" | "status">) => {
      if (!user) return;
      const id = crypto.randomUUID();
      const optimistic: Reminder = { ...data, id, status: "pending", createdAt: new Date().toISOString() };
      setReminders((prev) => [optimistic, ...prev]);

      const { error } = await supabase.from("reminders").insert({
        id,
        user_id: user.id,
        application_id: data.applicationId ?? null,
        title: data.title,
        due_date: data.dueDate,
        status: "pending",
        snooze_until: data.snoozeUntil ?? null,
      });
      if (error) {
        setReminders((prev) => prev.filter((r) => r.id !== id));
        toast.error("Failed to save reminder");
      }
    },
    [user]
  );

  const updateReminder = useCallback(
    async (updated: Reminder) => {
      if (!user) return;
      const prev = reminders.find((r) => r.id === updated.id);
      setReminders((list) => list.map((r) => (r.id === updated.id ? updated : r)));

      const { error } = await supabase
        .from("reminders")
        .update({
          title: updated.title,
          due_date: updated.dueDate,
          status: updated.status,
          snooze_until: updated.snoozeUntil ?? null,
          application_id: updated.applicationId ?? null,
        })
        .eq("id", updated.id);
      if (error) {
        if (prev) setReminders((list) => list.map((r) => (r.id === updated.id ? prev : r)));
        toast.error("Failed to update reminder");
      }
    },
    [user, reminders]
  );

  const deleteReminder = useCallback(
    async (id: string) => {
      if (!user) return;
      const prev = reminders.find((r) => r.id === id);
      setReminders((list) => list.filter((r) => r.id !== id));

      const { error } = await supabase.from("reminders").delete().eq("id", id);
      if (error) {
        if (prev) setReminders((list) => [prev, ...list]);
        toast.error("Failed to delete reminder");
      }
    },
    [user, reminders]
  );

  const dismissReminder = useCallback(
    async (id: string) => {
      if (!user) return;
      setReminders((list) =>
        list.map((r) => (r.id === id ? { ...r, status: "dismissed" as const } : r))
      );
      const { error } = await supabase
        .from("reminders")
        .update({ status: "dismissed" })
        .eq("id", id);
      if (error) toast.error("Failed to dismiss reminder");
    },
    [user]
  );

  const snoozeReminder = useCallback(
    async (id: string, days: number) => {
      if (!user) return;
      const snoozeUntil = format(addDays(new Date(), days), "yyyy-MM-dd");
      setReminders((list) =>
        list.map((r) =>
          r.id === id ? { ...r, status: "snoozed" as const, snoozeUntil, dueDate: snoozeUntil } : r
        )
      );
      const { error } = await supabase
        .from("reminders")
        .update({ status: "snoozed", snooze_until: snoozeUntil, due_date: snoozeUntil })
        .eq("id", id);
      if (error) toast.error("Failed to snooze reminder");
    },
    [user]
  );

  const activeReminders = reminders.filter((r) => r.status !== "dismissed");
  const overdueReminders = activeReminders.filter((r) => isOverdue(r.dueDate) && !isSameDay(r.dueDate));
  const todayReminders = activeReminders.filter((r) => isSameDay(r.dueDate));
  const upcomingReminders = activeReminders
    .filter((r) => !isOverdue(r.dueDate) && !isSameDay(r.dueDate))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const nextReminders = [...todayReminders, ...upcomingReminders].slice(0, 5);

  return {
    reminders,
    activeReminders,
    overdueReminders,
    todayReminders,
    upcomingReminders,
    nextReminders,
    addReminder,
    updateReminder,
    deleteReminder,
    dismissReminder,
    snoozeReminder,
  };
}
