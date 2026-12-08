"use client";

import { useRef } from "react";
import { useDndMonitor, useDraggable } from "@dnd-kit/core";
import Link from "next/link";
import { JobApplication } from "@/lib/types";
import { formatDateShort, formatSalary, cn } from "@/lib/utils";
import { Building2, Calendar } from "lucide-react";

interface KanbanCardProps {
  application: JobApplication;
}

export function KanbanCard({ application }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: application.id });

  // Releasing the mouse after a drag also fires a click, which would open the application.
  // Ignore clicks that come right after this card was dragged.
  const lastDragEnd = useRef(0);
  useDndMonitor({
    onDragEnd: ({ active }) => {
      if (active.id === application.id) lastDragEnd.current = Date.now();
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cn("cursor-grab active:cursor-grabbing touch-none", isDragging && "opacity-40")}
    >
      <Link
        href={`/applications/${application.id}`}
        className="block"
        draggable={false}
        onClick={(e) => {
          if (Date.now() - lastDragEnd.current < 300) e.preventDefault();
        }}
      >
        <KanbanCardContent application={application} />
      </Link>
    </div>
  );
}

/** The card's visible content; also rendered in the drag overlay that follows the pointer. */
export function KanbanCardContent({ application, dragging = false }: KanbanCardProps & { dragging?: boolean }) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-3 select-none",
        "hover:shadow-sm hover:border-indigo-200 dark:hover:border-indigo-700 transition-colors",
        dragging && "shadow-lg rotate-1 cursor-grabbing border-indigo-300 dark:border-indigo-600"
      )}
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
    </div>
  );
}
