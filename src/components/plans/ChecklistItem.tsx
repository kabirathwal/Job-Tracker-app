"use client";

import { useState, useRef } from "react";
import { ChecklistItem as ChecklistItemType } from "@/lib/types";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChecklistItemProps {
  item: ChecklistItemType;
  onToggle: () => void;
  onUpdate: (text: string) => void;
  onDelete: () => void;
}

export function ChecklistItem({ item, onToggle, onUpdate, onDelete }: ChecklistItemProps) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(item.text);
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = () => {
    if (text.trim()) onUpdate(text.trim());
    else setText(item.text);
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-2 py-1.5 group/item">
      <input
        type="checkbox"
        checked={item.completed}
        onChange={onToggle}
        className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 shrink-0 cursor-pointer"
      />
      {editing ? (
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setText(item.text); setEditing(false); } }}
          autoFocus
          className="flex-1 text-sm bg-transparent border-b border-indigo-400 outline-none py-0.5 text-gray-800 dark:text-slate-200"
        />
      ) : (
        <span
          onDoubleClick={() => setEditing(true)}
          className={cn("flex-1 text-sm cursor-text", item.completed ? "line-through text-gray-400 dark:text-slate-600" : "text-gray-700 dark:text-slate-300")}
          title="Double-click to edit"
        >
          {item.text}
        </span>
      )}
      <button
        onClick={onDelete}
        className="p-1 text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover/item:opacity-100 transition-opacity rounded"
        aria-label="Delete item"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
