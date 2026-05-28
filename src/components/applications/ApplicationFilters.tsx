"use client";

import { Search, X } from "lucide-react";
import { ApplicationStatus } from "@/lib/types";
import { STATUS_ORDER, STATUS_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type SortOption = "newest" | "oldest" | "company" | "status";

interface Filters {
  search: string;
  statuses: ApplicationStatus[];
}

interface ApplicationFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function ApplicationFilters({ filters, onChange, sort, onSortChange }: ApplicationFiltersProps) {
  const toggleStatus = (status: ApplicationStatus) => {
    const next = filters.statuses.includes(status)
      ? filters.statuses.filter((s) => s !== status)
      : [...filters.statuses, status];
    onChange({ ...filters, statuses: next });
  };

  const hasFilters = filters.search || filters.statuses.length > 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search by company, role, or status..."
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="text-xs border border-gray-200 dark:border-slate-700 rounded-lg px-2 py-2 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 shrink-0"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="company">Company A–Z</option>
          <option value="status">By status</option>
        </select>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        {STATUS_ORDER.map((status) => {
          const active = filters.statuses.includes(status);
          const colors = STATUS_COLORS[status];
          return (
            <button
              key={status}
              onClick={() => toggleStatus(status)}
              className={cn(
                "text-xs font-medium px-2.5 py-1 rounded-full border transition-all",
                active ? `${colors.bg} ${colors.text} ${colors.border}` : "bg-white dark:bg-slate-800 text-gray-500 dark:text-slate-400 border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600"
              )}
            >
              {status}
            </button>
          );
        })}
        {hasFilters && (
          <button
            onClick={() => onChange({ search: "", statuses: [] })}
            className="text-xs text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300 flex items-center gap-1 ml-1"
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
