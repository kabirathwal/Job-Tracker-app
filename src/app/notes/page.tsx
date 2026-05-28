"use client";

import { useState, useRef } from "react";
import { Plus, StickyNote } from "lucide-react";
import toast from "react-hot-toast";
import { useNotes } from "@/hooks/useNotes";
import { NoteCard } from "@/components/notes/NoteCard";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Note } from "@/lib/types";

export default function NotesPage() {
  const { notes, globalNote, setGlobalNote, addNote, updateNote, deleteNote } = useNotes();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Note | undefined>();
  const [deleteId, setDeleteId] = useState<string | undefined>();
  const [savedIndicator, setSavedIndicator] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleGlobalChange = (value: string) => {
    setGlobalNote(value);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      setSavedIndicator(true);
      setTimeout(() => setSavedIndicator(false), 2000);
    }, 800);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Notes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Interview prep, company research, ideas</p>
        </div>
        <button
          onClick={() => setEditorOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-200 transition-all"
        >
          <Plus size={16} /> New Note
        </button>
      </div>

      {/* Scratch pad */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 mb-8 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Scratch Pad</h2>
          {savedIndicator && <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded-md">Saved ✓</span>}
        </div>
        <textarea
          value={globalNote}
          onChange={(e) => handleGlobalChange(e.target.value)}
          placeholder="Quick notes, job search ideas, interview prep thoughts... This auto-saves."
          className="w-full min-h-[200px] text-sm border border-slate-200 dark:border-slate-700 rounded-xl p-4 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent text-slate-700 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 bg-slate-50 dark:bg-slate-900"
        />
      </div>

      {/* Saved notes */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100">Saved Notes</h2>
        <span className="text-xs text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-full">{notes.length} note{notes.length !== 1 ? "s" : ""}</span>
      </div>

      {notes.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <EmptyState
            icon={StickyNote}
            title="No saved notes"
            description="Create notes for interview prep, company research, or anything else"
            action={
              <button
                onClick={() => setEditorOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold rounded-xl"
              >
                <Plus size={16} /> New Note
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={() => setEditTarget(note)}
              onDelete={() => setDeleteId(note.id)}
            />
          ))}
        </div>
      )}

      <NoteEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSubmit={(data) => {
          addNote(data);
          toast.success("Note saved!");
          setEditorOpen(false);
        }}
      />

      {editTarget && (
        <NoteEditor
          open={!!editTarget}
          onClose={() => setEditTarget(undefined)}
          onSubmit={(data) => {
            updateNote({ ...editTarget, ...data });
            toast.success("Note updated!");
            setEditTarget(undefined);
          }}
          initialData={editTarget}
        />
      )}

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(undefined)}
        onConfirm={() => { if (deleteId) { deleteNote(deleteId); toast.success("Note deleted"); } setDeleteId(undefined); }}
        title="Delete Note"
        message="Delete this note? This cannot be undone."
      />
    </div>
  );
}
