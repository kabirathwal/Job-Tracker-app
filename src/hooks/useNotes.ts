"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { Note } from "@/lib/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useNotes() {
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const [notes, setNotes] = useState<Note[]>([]);
  const [globalNote, setGlobalNoteState] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!userId) { setNotes([]); setGlobalNoteState(""); return; }

    supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { console.error(error); toast.error("Failed to load notes"); return; }
        setNotes((data ?? []).map(mapRow));
      });

    supabase
      .from("global_notes")
      .select("content")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data }) => {
        setGlobalNoteState(data?.content ?? "");
      });
  }, [loading, userId]);

  const addNote = useCallback(
    async (data: { title: string; content: string }) => {
      if (!user) return;
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const optimistic: Note = { ...data, id, createdAt: now, updatedAt: now };
      setNotes((prev) => [optimistic, ...prev]);

      const { error } = await supabase.from("notes").insert({
        id,
        user_id: user.id,
        title: data.title,
        content: data.content,
      });
      if (error) {
        setNotes((prev) => prev.filter((n) => n.id !== id));
        toast.error("Failed to save note");
      }
    },
    [user]
  );

  const updateNote = useCallback(
    async (updated: Note) => {
      if (!user) return;
      const prev = notes.find((n) => n.id === updated.id);
      const now = new Date().toISOString();
      setNotes((list) =>
        list.map((n) => (n.id === updated.id ? { ...updated, updatedAt: now } : n))
      );

      const { error } = await supabase
        .from("notes")
        .update({ title: updated.title, content: updated.content, updated_at: now })
        .eq("id", updated.id);
      if (error) {
        if (prev) setNotes((list) => list.map((n) => (n.id === updated.id ? prev : n)));
        toast.error("Failed to update note");
      }
    },
    [user, notes]
  );

  const deleteNote = useCallback(
    async (id: string) => {
      if (!user) return;
      const prev = notes.find((n) => n.id === id);
      setNotes((list) => list.filter((n) => n.id !== id));

      const { error } = await supabase.from("notes").delete().eq("id", id);
      if (error) {
        if (prev) setNotes((list) => [prev, ...list]);
        toast.error("Failed to delete note");
      }
    },
    [user, notes]
  );

  const setGlobalNote = useCallback(
    (content: string) => {
      if (!user) return;
      setGlobalNoteState(content);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        const { error } = await supabase.from("global_notes").upsert(
          { user_id: user.id, content, updated_at: new Date().toISOString() },
          { onConflict: "user_id" }
        );
        if (error) toast.error("Failed to save scratch pad");
      }, 800);
    },
    [user]
  );

  return { notes, addNote, updateNote, deleteNote, globalNote, setGlobalNote };
}
