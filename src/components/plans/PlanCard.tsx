"use client";

import Link from "next/link";
import { Plan } from "@/lib/types";
import { calcCompletionPercent } from "@/lib/utils";
import { Trash2 } from "lucide-react";

interface PlanCardProps {
  plan: Plan;
  onDelete: () => void;
}

export function PlanCard({ plan, onDelete }: PlanCardProps) {
  const totalItems = plan.sections.reduce((acc, s) => acc + s.items.length, 0);
  const completedItems = plan.sections.reduce(
    (acc, s) => acc + s.items.filter((i) => i.completed).length,
    0
  );
  const pct = calcCompletionPercent(totalItems, completedItems);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5 hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-700 transition-all group relative">
      <button
        onClick={(e) => { e.preventDefault(); onDelete(); }}
        className="absolute top-3 right-3 p-1.5 text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity rounded"
        aria-label="Delete plan"
      >
        <Trash2 size={14} />
      </button>
      <Link href={`/plans/${plan.id}`} className="block">
        <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-1 pr-6 group-hover:text-indigo-700 dark:group-hover:text-indigo-400">{plan.title}</h3>
        {plan.description && <p className="text-xs text-gray-500 dark:text-slate-400 mb-3 line-clamp-2">{plan.description}</p>}
        <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-slate-500 mb-3">
          <span>{plan.sections.length} section{plan.sections.length !== 1 ? "s" : ""}</span>
          <span>·</span>
          <span>{completedItems}/{totalItems} tasks</span>
        </div>
        <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-1.5">
          <div
            className="bg-indigo-500 h-1.5 rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-right text-gray-400 dark:text-slate-500 mt-1">{pct}% complete</p>
      </Link>
    </div>
  );
}
