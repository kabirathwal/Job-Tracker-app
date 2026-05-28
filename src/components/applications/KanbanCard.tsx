"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { JobApplication } from "@/lib/types";
import { formatDateShort, formatSalary, cn } from "@/lib/utils";
import { Building2, Calendar } from "lucide-react";

interface KanbanCardProps {
  application: JobApplication;
}

export function KanbanCard({ application }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: application.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-3 select-none",
        "hover:shadow-sm hover:border-indigo-200 dark:hover:border-indigo-700 transition-all",
        isDragging && "opacity-50 shadow-lg rotate-1"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing"
      >
        <Link
          href={`/applications/${application.id}`}
          className="block"
          onClick={(e) => isDragging && e.preventDefault()}
        >
          <p className="font-semibold text-xs text-gray-900 dark:text-slate-100 truncate mb-1">
            {application.role}
          </p>
          <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400 mb-2">
            <Building2 size={10} />
            <span className="truncate">{application.company}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-400 dark:text-slate-500">
            <div className="flex items-center gap-1">
              <Calendar size={10} />
              {formatDateShort(application.dateApplied)}
            </div>
            {(application.salaryMin || application.salaryMax) && (
              <span>{formatSalary(application.salaryMin, application.salaryMax)}</span>
            )}
          </div>
        </Link>
      </div>
    </div>
  );
}
