"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useApplications } from "@/hooks/useApplications";
import { useReminders } from "@/hooks/useReminders";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { StatusBadge } from "@/components/applications/StatusBadge";
import { ReminderForm } from "@/components/reminders/ReminderForm";
import { ReminderItem } from "@/components/reminders/ReminderItem";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { formatDate, formatSalary, cn } from "@/lib/utils";
import { STATUS_ORDER, STATUS_COLORS } from "@/lib/constants";
import { ApplicationStatus } from "@/lib/types";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  ExternalLink,
  Bell,
  Plus,
  Building2,
  Calendar,
  DollarSign,
  User,
  Mail,
  Link as LinkIcon,
} from "lucide-react";

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { getById, updateApplication, deleteApplication, updateNotes, updateStatus } = useApplications();
  const {
    reminders,
    addReminder,
    dismissReminder,
    snoozeReminder,
    deleteReminder,
  } = useReminders();

  const app = getById(id);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [reminderFormOpen, setReminderFormOpen] = useState(false);
  const [notes, setNotes] = useState(app?.notes ?? "");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [savedIndicator, setSavedIndicator] = useState(false);

  useEffect(() => {
    if (app) setNotes(app.notes ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app?.id]);

  if (!app) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-slate-400 mb-4">Application not found.</p>
        <Link href="/applications" className="text-indigo-600 hover:underline text-sm">
          ← Back to Applications
        </Link>
      </div>
    );
  }

  const linkedReminders = reminders.filter(
    (r) => r.applicationId === id && r.status !== "dismissed"
  );

  const handleNoteChange = (value: string) => {
    setNotes(value);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      updateNotes(id, value);
      setSavedIndicator(true);
      setTimeout(() => setSavedIndicator(false), 2000);
    }, 800);
  };

  const handleDelete = () => {
    deleteApplication(id);
    toast.success("Application deleted");
    router.push("/applications");
  };

  const fields = [
    { icon: Building2, label: "Company", value: app.company },
    { icon: Calendar, label: "Date Applied", value: formatDate(app.dateApplied) },
    {
      icon: DollarSign,
      label: "Salary Range",
      value: formatSalary(app.salaryMin, app.salaryMax),
    },
    { icon: User, label: "Contact", value: app.contactName || "—" },
    { icon: Mail, label: "Contact Email", value: app.contactEmail || "—" },
  ];

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/applications"
          className="flex items-center gap-1 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
        >
          <ArrowLeft size={16} /> Applications
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">{app.role}</h1>
            <p className="text-gray-500 dark:text-slate-400 text-sm mt-1">{app.company}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={app.status} />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditOpen(true)}
              aria-label="Edit"
            >
              <Pencil size={14} /> Edit
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              aria-label="Delete"
            >
              <Trash2 size={14} />
            </Button>
          </div>
        </div>

        {/* Quick status change */}
        <div className="flex flex-wrap gap-2 mb-5 pt-1">
          {STATUS_ORDER.map((s) => {
            const active = app.status === s;
            const colors = STATUS_COLORS[s];
            return (
              <button
                key={s}
                onClick={() => {
                  if (!active) {
                    updateStatus(id, s as ApplicationStatus);
                    toast.success(`Marked as ${s}`);
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border transition-all",
                  active
                    ? `${colors.bg} ${colors.text} ${colors.border} shadow-sm`
                    : "bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-600 dark:hover:text-slate-300"
                )}
              >
                {active && <span className={cn("w-1.5 h-1.5 rounded-full", colors.dot)} />}
                {s}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          {fields.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-2">
              <Icon size={15} className="text-gray-400 dark:text-slate-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500">{label}</p>
                <p className="text-gray-700 dark:text-slate-200 font-medium">{value}</p>
              </div>
            </div>
          ))}
          {app.jobUrl && (
            <div className="flex items-start gap-2">
              <LinkIcon size={15} className="text-gray-400 dark:text-slate-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500">Job URL</p>
                <a
                  href={app.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:underline text-sm flex items-center gap-1 font-medium"
                >
                  View Posting <ExternalLink size={12} />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900 dark:text-slate-100">Notes</h2>
          {savedIndicator && (
            <span className="text-xs text-green-600 dark:text-emerald-400 font-medium">Saved ✓</span>
          )}
        </div>
        <textarea
          value={notes}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="Add notes about this application — interview prep, recruiter info, follow-up actions..."
          className="w-full min-h-[140px] text-sm border border-gray-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:placeholder:text-slate-600 rounded-lg p-3 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Reminders */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
            <Bell size={16} className="text-amber-500" /> Reminders
          </h2>
          <Button variant="secondary" size="sm" onClick={() => setReminderFormOpen(true)}>
            <Plus size={14} /> Add Reminder
          </Button>
        </div>
        {linkedReminders.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-slate-500">No reminders for this application.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {linkedReminders.map((r) => (
              <ReminderItem
                key={r.id}
                reminder={r}
                onDismiss={() => dismissReminder(r.id)}
                onSnooze={(days) => snoozeReminder(r.id, days)}
                onDelete={() => deleteReminder(r.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Mounted only while open, so the form starts from the current values every time. */}
      {editOpen && (
        <ApplicationForm
          open={editOpen}
          onClose={() => setEditOpen(false)}
          onSubmit={(data) => {
            updateApplication({ ...app, ...data });
            toast.success("Application updated!");
            setEditOpen(false);
          }}
          initialData={app}
        />
      )}

      <ReminderForm
        open={reminderFormOpen}
        onClose={() => setReminderFormOpen(false)}
        onSubmit={(data) => {
          addReminder({ ...data, applicationId: id });
          toast.success("Reminder added!");
          setReminderFormOpen(false);
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Application"
        message={`Delete "${app.role} at ${app.company}"? This cannot be undone.`}
      />
    </div>
  );
}
