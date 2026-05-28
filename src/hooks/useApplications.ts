"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { JobApplication, ApplicationStatus } from "@/lib/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): JobApplication {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    dateApplied: row.date_applied,
    status: row.status as ApplicationStatus,
    salaryMin: row.salary_min ?? undefined,
    salaryMax: row.salary_max ?? undefined,
    jobUrl: row.job_url ?? undefined,
    contactName: row.contact_name ?? undefined,
    contactEmail: row.contact_email ?? undefined,
    notes: row.notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useApplications() {
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const [applications, setApplications] = useState<JobApplication[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!userId) { setApplications([]); return; }
    supabase
      .from("applications")
      .select("*")
      .order("date_applied", { ascending: false })
      .then(({ data, error }) => {
        if (error) { console.error(error); toast.error("Failed to load applications"); return; }
        setApplications((data ?? []).map(mapRow));
      });
  }, [loading, userId]);

  const addApplication = useCallback(
    async (data: Omit<JobApplication, "id" | "createdAt" | "updatedAt" | "notes">) => {
      if (!user) return;
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const optimistic: JobApplication = { ...data, id, notes: "", createdAt: now, updatedAt: now };
      setApplications((prev) => [optimistic, ...prev]);

      const { error } = await supabase.from("applications").insert({
        id,
        user_id: user.id,
        company: data.company,
        role: data.role,
        date_applied: data.dateApplied,
        status: data.status,
        salary_min: data.salaryMin ?? null,
        salary_max: data.salaryMax ?? null,
        job_url: data.jobUrl ?? null,
        contact_name: data.contactName ?? null,
        contact_email: data.contactEmail ?? null,
        notes: "",
      });
      if (error) {
        setApplications((prev) => prev.filter((a) => a.id !== id));
        toast.error("Failed to save application");
      }
    },
    [user]
  );

  const updateApplication = useCallback(
    async (updated: JobApplication) => {
      if (!user) return;
      const prev = applications.find((a) => a.id === updated.id);
      const now = new Date().toISOString();
      setApplications((list) =>
        list.map((a) => (a.id === updated.id ? { ...updated, updatedAt: now } : a))
      );

      const { error } = await supabase
        .from("applications")
        .update({
          company: updated.company,
          role: updated.role,
          date_applied: updated.dateApplied,
          status: updated.status,
          salary_min: updated.salaryMin ?? null,
          salary_max: updated.salaryMax ?? null,
          job_url: updated.jobUrl ?? null,
          contact_name: updated.contactName ?? null,
          contact_email: updated.contactEmail ?? null,
          notes: updated.notes,
          updated_at: now,
        })
        .eq("id", updated.id);
      if (error) {
        if (prev) setApplications((list) => list.map((a) => (a.id === updated.id ? prev : a)));
        toast.error("Failed to update application");
      }
    },
    [user, applications]
  );

  const deleteApplication = useCallback(
    async (id: string) => {
      if (!user) return;
      const prev = applications.find((a) => a.id === id);
      setApplications((list) => list.filter((a) => a.id !== id));

      const { error } = await supabase.from("applications").delete().eq("id", id);
      if (error) {
        if (prev) setApplications((list) => [prev, ...list]);
        toast.error("Failed to delete application");
      }
    },
    [user, applications]
  );

  const updateStatus = useCallback(
    async (id: string, status: ApplicationStatus) => {
      if (!user) return;
      const prev = applications.find((a) => a.id === id);
      const now = new Date().toISOString();
      setApplications((list) =>
        list.map((a) => (a.id === id ? { ...a, status, updatedAt: now } : a))
      );

      const { error } = await supabase
        .from("applications")
        .update({ status, updated_at: now })
        .eq("id", id);
      if (error) {
        if (prev) setApplications((list) => list.map((a) => (a.id === id ? prev : a)));
        toast.error("Failed to update status");
      }
    },
    [user, applications]
  );

  const updateNotes = useCallback(
    async (id: string, notes: string) => {
      if (!user) return;
      const now = new Date().toISOString();
      setApplications((list) =>
        list.map((a) => (a.id === id ? { ...a, notes, updatedAt: now } : a))
      );

      const { error } = await supabase
        .from("applications")
        .update({ notes, updated_at: now })
        .eq("id", id);
      if (error) toast.error("Failed to save notes");
    },
    [user]
  );

  const getById = useCallback(
    (id: string) => applications.find((a) => a.id === id),
    [applications]
  );

  const stats = {
    total: applications.length,
    activeInterviews: applications.filter(
      (a) => a.status === "Interview" || a.status === "Phone Screen"
    ).length,
    offers: applications.filter((a) => a.status === "Offer").length,
    responseRate:
      applications.length === 0
        ? 0
        : Math.round(
            (applications.filter(
              (a) => a.status !== "Applied/Waiting" && a.status !== "Ghosted"
            ).length /
              applications.length) *
              100
          ),
  };

  const recentApplications = [...applications]
    .sort((a, b) => b.dateApplied.localeCompare(a.dateApplied))
    .slice(0, 10);

  return {
    applications,
    addApplication,
    updateApplication,
    deleteApplication,
    updateStatus,
    updateNotes,
    getById,
    stats,
    recentApplications,
  };
}
