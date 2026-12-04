import { describe, expect, it } from "vitest";
import { addDays, format } from "date-fns";
import { remindersToNotify } from "@/hooks/useReminderNotifications";
import { Reminder, ReminderStatus } from "@/lib/types";

const today = format(new Date(), "yyyy-MM-dd");
const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");

function reminder(id: string, status: ReminderStatus, dueDate = today): Reminder {
  return { id, title: id, status, dueDate, createdAt: today };
}

describe("remindersToNotify", () => {
  it("notifies pending and snoozed reminders due today, not dismissed or future ones", () => {
    const list = [
      reminder("pending", "pending"),
      reminder("snoozed", "snoozed"),
      reminder("dismissed", "dismissed"),
      reminder("tomorrow", "pending", tomorrow),
    ];
    expect(remindersToNotify(list, new Set()).map((r) => r.id)).toEqual(["pending", "snoozed"]);
  });

  it("skips reminders that already fired", () => {
    expect(remindersToNotify([reminder("pending", "pending")], new Set(["pending"]))).toEqual([]);
  });
});
