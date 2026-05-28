"use client";

import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

type View = "kanban" | "list";

interface ViewToggleProps {
  view: View;
  onChange: (view: View) => void;
}

export function ViewToggle({ view, onChange }: ViewToggleProps) {
  return (
    <div className="flex rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1 gap-1">
      {(["kanban", "list"] as View[]).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
            view === v
              ? "bg-indigo-600 text-white"
              : "text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200"
          )}
          aria-label={`${v} view`}
        >
          {v === "kanban" ? <LayoutGrid size={15} /> : <List size={15} />}
          <span className="capitalize hidden sm:inline">{v}</span>
        </button>
      ))}
    </div>
  );
}
