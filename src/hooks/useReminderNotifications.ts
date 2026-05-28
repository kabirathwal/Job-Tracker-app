"use client";

import { useEffect, useRef } from "react";
import { Reminder } from "@/lib/types";
import { isSameDay } from "@/lib/utils";

export function useReminderNotifications(reminders: Reminder[]) {
  const firedIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) return;

    const check = () => {
      if (Notification.permission !== "granted") return;
      reminders
        .filter(
          (r) =>
            r.status === "pending" &&
            isSameDay(r.dueDate) &&
            !firedIds.current.has(r.id)
        )
        .forEach((r) => {
          firedIds.current.add(r.id);
          new Notification("Job Search Reminder", {
            body: r.title,
            icon: "/favicon.ico",
          });
        });
    };

    check();
    const interval = setInterval(check, 60_000);
    return () => clearInterval(interval);
  }, [reminders]);
}
