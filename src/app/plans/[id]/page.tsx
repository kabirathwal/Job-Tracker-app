"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { usePlans } from "@/hooks/usePlans";
import { PlanSection } from "@/components/plans/PlanSection";
import { Button } from "@/components/ui/Button";
import { calcCompletionPercent } from "@/lib/utils";
import { ArrowLeft, Plus } from "lucide-react";

export default function PlanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    getById,
    updatePlan,
    addSection,
    updateSection,
    deleteSection,
    addItem,
    updateItem,
    toggleItem,
    deleteItem,
  } = usePlans();

  const plan = getById(id);
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  // Filled from the plan when editing starts: the plan hasn't loaded yet on the first render.
  const [titleVal, setTitleVal] = useState("");
  const [descVal, setDescVal] = useState("");
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [addingSection, setAddingSection] = useState(false);

  if (!plan) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-slate-400 mb-4">Plan not found.</p>
        <Link href="/plans" className="text-indigo-600 hover:underline text-sm">← Back to Plans</Link>
      </div>
    );
  }

  const totalItems = plan.sections.reduce((acc, s) => acc + s.items.length, 0);
  const completedItems = plan.sections.reduce((acc, s) => acc + s.items.filter((i) => i.completed).length, 0);
  const pct = calcCompletionPercent(totalItems, completedItems);

  const commitTitle = () => {
    if (titleVal.trim()) updatePlan({ ...plan, title: titleVal.trim() });
    else setTitleVal(plan.title);
    setEditingTitle(false);
  };

  const commitDesc = () => {
    updatePlan({ ...plan, description: descVal || undefined });
    setEditingDesc(false);
  };

  const handleAddSection = () => {
    if (newSectionTitle.trim()) {
      addSection(id, newSectionTitle.trim());
      setNewSectionTitle("");
      setAddingSection(false);
      toast.success("Section added!");
    }
  };

  return (
    <div className="max-w-2xl">
      <Link href="/plans" className="flex items-center gap-1 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 mb-6">
        <ArrowLeft size={16} /> Plans
      </Link>

      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 mb-6">
        {editingTitle ? (
          <input
            value={titleVal}
            onChange={(e) => setTitleVal(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => { if (e.key === "Enter") commitTitle(); if (e.key === "Escape") { setTitleVal(plan.title); setEditingTitle(false); } }}
            autoFocus
            className="text-2xl font-bold w-full border-b-2 border-indigo-400 outline-none mb-2 bg-transparent dark:text-slate-100"
          />
        ) : (
          <h1
            onDoubleClick={() => { setTitleVal(plan.title); setEditingTitle(true); }}
            className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-2 cursor-text"
            title="Double-click to edit"
          >
            {plan.title}
          </h1>
        )}

        {editingDesc ? (
          <textarea
            value={descVal}
            onChange={(e) => setDescVal(e.target.value)}
            onBlur={commitDesc}
            autoFocus
            rows={2}
            className="text-sm text-gray-500 dark:text-slate-400 w-full border border-gray-200 dark:border-slate-600 dark:bg-slate-700 rounded p-2 outline-none focus:ring-1 focus:ring-indigo-400 resize-none"
          />
        ) : (
          <p
            onDoubleClick={() => { setDescVal(plan.description ?? ""); setEditingDesc(true); }}
            className="text-sm text-gray-500 dark:text-slate-400 cursor-text mb-4"
            title="Double-click to edit"
          >
            {plan.description || <span className="text-gray-300 dark:text-slate-600">Add a description...</span>}
          </p>
        )}

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400 dark:text-slate-500">
            <span>{completedItems} of {totalItems} tasks complete</span>
            <span>{pct}%</span>
          </div>
          <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2">
            <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Sections */}
      {plan.sections.map((section) => (
        <PlanSection
          key={section.id}
          section={section}
          onUpdateTitle={(title) => updateSection(id, section.id, title)}
          onDelete={() => { deleteSection(id, section.id); toast.success("Section deleted"); }}
          onAddItem={(text) => addItem(id, section.id, text)}
          onToggleItem={(itemId) => toggleItem(id, section.id, itemId)}
          onUpdateItem={(itemId, text) => updateItem(id, section.id, itemId, text)}
          onDeleteItem={(itemId) => deleteItem(id, section.id, itemId)}
        />
      ))}

      {/* Add section */}
      {addingSection ? (
        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-dashed border-indigo-300 dark:border-indigo-700 rounded-xl px-4 py-3">
          <input
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAddSection(); if (e.key === "Escape") setAddingSection(false); }}
            placeholder="Section title (e.g. Week 1, Days 1-30)"
            autoFocus
            className="flex-1 text-sm outline-none bg-transparent dark:text-slate-200 dark:placeholder:text-slate-600"
          />
          <Button size="sm" onClick={handleAddSection}>Add</Button>
          <Button size="sm" variant="ghost" onClick={() => setAddingSection(false)}>Cancel</Button>
        </div>
      ) : (
        <button
          onClick={() => setAddingSection(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-gray-200 dark:border-slate-700 text-sm text-gray-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
        >
          <Plus size={16} /> Add Section
        </button>
      )}
    </div>
  );
}
