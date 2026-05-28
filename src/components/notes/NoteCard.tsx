"use client";

import { Note } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";

interface NoteCardProps {
  note: Note;
  onEdit: () => void;
  onDelete: () => void;
}

export function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4 hover:shadow-sm transition-shadow group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-gray-900 dark:text-slate-100 text-sm truncate">{note.title}</h3>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button onClick={onEdit} className="p-1 text-gray-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded" aria-label="Edit note">
            <Pencil size={14} />
          </button>
          <button onClick={onDelete} className="p-1 text-gray-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded" aria-label="Delete note">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <p className="text-sm text-gray-500 dark:text-slate-400 line-clamp-3 whitespace-pre-wrap">{note.content || "No content"}</p>
      <p className="text-xs text-gray-300 dark:text-slate-600 mt-3">{formatDate(note.updatedAt)}</p>
    </div>
  );
}
