"use client";

import { useState } from "react";
import { PlanSection as PlanSectionType } from "@/lib/types";
import { ChecklistItem } from "./ChecklistItem";
import { Plus, ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlanSectionProps {
  section: PlanSectionType;
  onUpdateTitle: (title: string) => void;
  onDelete: () => void;
  onAddItem: (text: string) => void;
  onToggleItem: (itemId: string) => void;
  onUpdateItem: (itemId: string, text: string) => void;
  onDeleteItem: (itemId: string) => void;
}

export function PlanSection({
  section,
  onUpdateTitle,
  onDelete,
  onAddItem,
  onToggleItem,
  onUpdateItem,
  onDeleteItem,
}: PlanSectionProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(section.title);
  const [newItemText, setNewItemText] = useState("");

  const commitTitle = () => {
    if (title.trim()) onUpdateTitle(title.trim());
    else setTitle(section.title);
    setEditingTitle(false);
  };

  const handleAddItem = () => {
    if (newItemText.trim()) {
      onAddItem(newItemText.trim());
      setNewItemText("");
    }
  };

  const completedCount = section.items.filter((i) => i.completed).length;

  return (
    <div className="border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-800 mb-4">
      <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 dark:bg-slate-900 border-b border-gray-100 dark:border-slate-700 group">
        <button onClick={() => setCollapsed(!collapsed)} className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300">
          {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
        {editingTitle ? (
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => { if (e.key === "Enter") commitTitle(); if (e.key === "Escape") { setTitle(section.title); setEditingTitle(false); } }}
            autoFocus
            className="flex-1 text-sm font-semibold bg-transparent border-b border-indigo-400 outline-none text-gray-800 dark:text-slate-200"
          />
        ) : (
          <span className="flex-1 text-sm font-semibold text-gray-800 dark:text-slate-200">{section.title}</span>
        )}
        <span className="text-xs text-gray-400 dark:text-slate-500">{completedCount}/{section.items.length}</span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => setEditingTitle(true)} className="p-1 text-gray-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded" aria-label="Rename section">
            <Pencil size={13} />
          </button>
          <button onClick={onDelete} className="p-1 text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 rounded" aria-label="Delete section">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 py-3">
          {section.items.map((item) => (
            <ChecklistItem
              key={item.id}
              item={item}
              onToggle={() => onToggleItem(item.id)}
              onUpdate={(text) => onUpdateItem(item.id, text)}
              onDelete={() => onDeleteItem(item.id)}
            />
          ))}
          <div className="flex items-center gap-2 mt-2">
            <input
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
              placeholder="Add task..."
              className="flex-1 text-sm text-gray-600 dark:text-slate-400 placeholder:text-gray-300 dark:placeholder:text-slate-600 bg-transparent border-b border-dashed border-gray-200 dark:border-slate-700 focus:border-indigo-400 outline-none py-1"
            />
            <button
              onClick={handleAddItem}
              className={cn("p-1 rounded transition-colors", newItemText.trim() ? "text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30" : "text-gray-300 dark:text-slate-600")}
              aria-label="Add task"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
