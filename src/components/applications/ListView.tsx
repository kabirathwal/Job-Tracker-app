"use client";

import Link from "next/link";
import { JobApplication, ApplicationStatus } from "@/lib/types";
import { formatDate, formatSalary } from "@/lib/utils";
import { StatusPicker } from "./StatusPicker";
import { ExternalLink, Pencil, Trash2, Briefcase } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";

interface ListViewProps {
  applications: JobApplication[];
  onStatusChange: (id: string, status: ApplicationStatus) => void;
  onEdit: (app: JobApplication) => void;
  onDelete: (id: string) => void;
}

export function ListView({ applications, onStatusChange, onEdit, onDelete }: ListViewProps) {
  if (applications.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No applications match your filters"
        description="Try clearing the search or status filters"
      />
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Company / Role</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide hidden sm:table-cell">Date Applied</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Status</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide hidden md:table-cell">Salary</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
          {applications.map((app) => (
            <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors group">
              <td className="px-4 py-3">
                <Link href={`/applications/${app.id}`} className="block hover:text-indigo-700 dark:hover:text-indigo-400">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{app.company}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">{app.role}</p>
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-sm hidden sm:table-cell">
                {formatDate(app.dateApplied)}
              </td>
              <td className="px-4 py-3">
                <StatusPicker
                  status={app.status}
                  onChange={(s) => onStatusChange(app.id, s)}
                  size="sm"
                />
              </td>
              <td className="px-4 py-3 text-slate-500 dark:text-slate-400 hidden md:table-cell">
                {formatSalary(app.salaryMin, app.salaryMax)}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {app.jobUrl && (
                    <a
                      href={app.jobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
                      aria-label="Open job posting"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <button
                    onClick={() => onEdit(app)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                    aria-label="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => onDelete(app.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                    aria-label="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
