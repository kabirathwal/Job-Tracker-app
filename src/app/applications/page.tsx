"use client";

import { useState, useMemo } from "react";
import { Plus, Briefcase } from "lucide-react";
import toast from "react-hot-toast";
import { useApplications } from "@/hooks/useApplications";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { KanbanBoard } from "@/components/applications/KanbanBoard";
import { ListView } from "@/components/applications/ListView";
import { ViewToggle } from "@/components/applications/ViewToggle";
import { ApplicationFilters, SortOption } from "@/components/applications/ApplicationFilters";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { JobApplication, ApplicationStatus } from "@/lib/types";
import { STATUS_ORDER } from "@/lib/constants";

export default function ApplicationsPage() {
  const { applications, addApplication, updateApplication, updateStatus, deleteApplication } =
    useApplications();

  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<JobApplication | undefined>();
  const [deleteId, setDeleteId] = useState<string | undefined>();
  const [filters, setFilters] = useState({ search: "", statuses: [] as ApplicationStatus[] });
  const [sort, setSort] = useState<SortOption>("newest");

  const filtered = useMemo(() => {
    const result = applications.filter((a) => {
      const matchSearch =
        !filters.search ||
        a.company.toLowerCase().includes(filters.search.toLowerCase()) ||
        a.role.toLowerCase().includes(filters.search.toLowerCase()) ||
        a.status.toLowerCase().includes(filters.search.toLowerCase());
      const matchStatus =
        filters.statuses.length === 0 || filters.statuses.includes(a.status);
      return matchSearch && matchStatus;
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "newest":  return b.dateApplied.localeCompare(a.dateApplied);
        case "oldest":  return a.dateApplied.localeCompare(b.dateApplied);
        case "company": return a.company.localeCompare(b.company);
        case "status":  return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      }
    });
  }, [applications, filters, sort]);

  const handleAdd = (data: Omit<JobApplication, "id" | "createdAt" | "updatedAt" | "notes">) => {
    addApplication(data);
    toast.success("Application added!");
  };

  const handleEdit = (data: Omit<JobApplication, "id" | "createdAt" | "updatedAt" | "notes">) => {
    if (!editTarget) return;
    updateApplication({ ...editTarget, ...data });
    toast.success("Application updated!");
    setEditTarget(undefined);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Applications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{applications.length} total application{applications.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-200 transition-all"
        >
          <Plus size={16} /> Add Application
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 mb-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <ApplicationFilters filters={filters} onChange={setFilters} sort={sort} onSortChange={setSort} />
          </div>
          <ViewToggle view={view} onChange={setView} />
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <EmptyState
            icon={Briefcase}
            title="No applications yet"
            description="Start tracking your job search by adding your first application"
            action={
              <button
                onClick={() => setFormOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-200"
              >
                <Plus size={16} /> Add Application
              </button>
            }
          />
        </div>
      ) : view === "kanban" ? (
        <KanbanBoard
          applications={filtered}
          onStatusChange={(id, status) => {
            updateStatus(id, status);
            toast.success(`Moved to ${status}`);
          }}
        />
      ) : (
        <ListView
          applications={filtered}
          onStatusChange={(id, status) => {
            updateStatus(id, status);
            toast.success(`Marked as ${status}`);
          }}
          onEdit={(app) => setEditTarget(app)}
          onDelete={(id) => setDeleteId(id)}
        />
      )}

      <ApplicationForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleAdd} />

      {editTarget && (
        <ApplicationForm
          open={!!editTarget}
          onClose={() => setEditTarget(undefined)}
          onSubmit={handleEdit}
          initialData={editTarget}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(undefined)}
        onConfirm={() => { if (deleteId) { deleteApplication(deleteId); toast.success("Deleted"); } setDeleteId(undefined); }}
        title="Delete Application"
        message="Are you sure you want to delete this application? This cannot be undone."
      />
    </div>
  );
}
