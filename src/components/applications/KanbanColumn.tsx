"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ApplicationStatus, JobApplication } from "@/lib/types";
import { STATUS_COLUMN_COLORS, STATUS_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { KanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  status: ApplicationStatus;
  applications: JobApplication[];
}

export function KanbanColumn({ status, applications }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const colors = STATUS_COLORS[status];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col w-64 shrink-0 bg-gray-50 dark:bg-slate-900 rounded-xl border-t-4 border border-gray-200 dark:border-slate-700",
        STATUS_COLUMN_COLORS[status],
        isOver && "ring-2 ring-indigo-300"
      )}
    >
      <div className="px-3 py-2.5 border-b border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <span className={cn("text-xs font-semibold", colors.text)}>{status}</span>
          <span className="text-xs bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400 rounded-full px-2 py-0.5 font-medium">
            {applications.length}
          </span>
        </div>
      </div>
      <SortableContext
        items={applications.map((a) => a.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-2 p-2 min-h-[120px]">
          {applications.map((app) => (
            <KanbanCard key={app.id} application={app} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
