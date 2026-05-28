"use client";

import { useState } from "react";
import { Plus, ClipboardList } from "lucide-react";
import toast from "react-hot-toast";
import { usePlans } from "@/hooks/usePlans";
import { PlanCard } from "@/components/plans/PlanCard";
import { PlanForm } from "@/components/plans/PlanForm";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";

export default function PlansPage() {
  const { plans, addPlan, deletePlan } = usePlans();
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | undefined>();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Plans</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your 30/60/90 day job search roadmaps</p>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-200 transition-all"
        >
          <Plus size={16} /> New Plan
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <EmptyState
            icon={ClipboardList}
            title="No plans yet"
            description="Create a structured 30/60/90 day plan to stay organized in your job search"
            action={
              <button
                onClick={() => setFormOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold rounded-xl"
              >
                <Plus size={16} /> New Plan
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} onDelete={() => setDeleteId(plan.id)} />
          ))}
        </div>
      )}

      <PlanForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => { addPlan(data); toast.success("Plan created!"); setFormOpen(false); }}
      />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(undefined)}
        onConfirm={() => { if (deleteId) { deletePlan(deleteId); toast.success("Plan deleted"); } setDeleteId(undefined); }}
        title="Delete Plan"
        message="Delete this plan and all its sections? This cannot be undone."
      />
    </div>
  );
}
