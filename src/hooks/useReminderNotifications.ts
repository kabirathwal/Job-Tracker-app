"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Reminder } from "@/lib/types";
import { isSameDay } from "@/lib/utils";

type PermissionState = NotificationPermission | "unsupported";

// The Notification API has no change event, so components re-read the permission
// after requestNotificationPermission() resolves.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getPermission(): PermissionState {
  return "Notification" in window ? Notification.permission : "unsupported";
}

/** Current notification permission; "unsupported" on the server and in browsers without the API. */
export function useNotificationPermission(): PermissionState {
  return useSyncExternalStore(subscribe, getPermission, () => "unsupported");
}

/** Ask for permission. Call only from a user action such as a button click. */
export async function requestNotificationPermission() {
  if (!("Notification" in window)) return;
  await Notification.requestPermission();
  listeners.forEach((listener) => listener());
}

/** Reminders that should notify now: due today and not dismissed (snoozed ones notify on their new date). */
export function remindersToNotify(reminders: Reminder[], alreadyFired: Set<string>): Reminder[] {
  return reminders.filter(
    (r) => r.status !== "dismissed" && isSameDay(r.dueDate) && !alreadyFired.has(r.id)
  );
}

export function useReminderNotifications(reminders: Reminder[]) {
  const firedIds = useRef<Set<string>>(new Set());
  const permission = useNotificationPermission();

  useEffect(() => {
    if (permission !== "granted") return;

    const check = () => {
      remindersToNotify(reminders, firedIds.current).forEach((r) => {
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
  }, [reminders, permission]);
}
