"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { Plan, PlanSection, ChecklistItem } from "@/lib/types";
import { PlanRow } from "@/lib/db-rows";
import { generateId } from "@/lib/utils";

function mapRow(row: PlanRow): Plan {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    sections: (row.sections as PlanSection[] | null) ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function persistSections(planId: string, sections: PlanSection[]): Promise<boolean> {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("plans")
    .update({ sections, updated_at: now })
    .eq("id", planId);
  return !error;
}

export function usePlans() {
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!userId) { setPlans([]); return; }
    supabase
      .from("plans")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { console.error(error); toast.error("Failed to load plans"); return; }
        setPlans((data ?? []).map(mapRow));
      });
  }, [loading, userId]);

  const addPlan = useCallback(
    async (data: { title: string; description?: string }) => {
      if (!user) return;
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const optimistic: Plan = { ...data, id, sections: [], createdAt: now, updatedAt: now };
      setPlans((prev) => [optimistic, ...prev]);

      const { error } = await supabase.from("plans").insert({
        id,
        user_id: user.id,
        title: data.title,
        description: data.description ?? null,
        sections: [],
      });
      if (error) {
        setPlans((prev) => prev.filter((p) => p.id !== id));
        toast.error("Failed to save plan");
      }
    },
    [user]
  );

  const updatePlan = useCallback(
    async (updated: Plan) => {
      if (!user) return;
      const prev = plans.find((p) => p.id === updated.id);
      const now = new Date().toISOString();
      setPlans((list) => list.map((p) => (p.id === updated.id ? { ...updated, updatedAt: now } : p)));

      const { error } = await supabase
        .from("plans")
        .update({ title: updated.title, description: updated.description ?? null, sections: updated.sections, updated_at: now })
        .eq("id", updated.id);
      if (error) {
        if (prev) setPlans((list) => list.map((p) => (p.id === updated.id ? prev : p)));
        toast.error("Failed to update plan");
      }
    },
    [user, plans]
  );

  const deletePlan = useCallback(
    async (id: string) => {
      if (!user) return;
      const prev = plans.find((p) => p.id === id);
      setPlans((list) => list.filter((p) => p.id !== id));

      const { error } = await supabase.from("plans").delete().eq("id", id);
      if (error) {
        if (prev) setPlans((list) => [prev, ...list]);
        toast.error("Failed to delete plan");
      }
    },
    [user, plans]
  );

  const mutateSections = useCallback(
    async (planId: string, updater: (sections: PlanSection[]) => PlanSection[]) => {
      setPlans((list) => {
        const updated = list.map((p) => {
          if (p.id !== planId) return p;
          const newSections = updater(p.sections);
          const now = new Date().toISOString();
          persistSections(planId, newSections).then((ok) => {
            if (!ok) toast.error("Failed to save changes");
          });
          return { ...p, sections: newSections, updatedAt: now };
        });
        return updated;
      });
    },
    []
  );

  const addSection = useCallback(
    (planId: string, title: string) => {
      const section: PlanSection = { id: generateId(), title, items: [] };
      mutateSections(planId, (sections) => [...sections, section]);
    },
    [mutateSections]
  );

  const updateSection = useCallback(
    (planId: string, sectionId: string, title: string) => {
      mutateSections(planId, (sections) =>
        sections.map((s) => (s.id === sectionId ? { ...s, title } : s))
      );
    },
    [mutateSections]
  );

  const deleteSection = useCallback(
    (planId: string, sectionId: string) => {
      mutateSections(planId, (sections) => sections.filter((s) => s.id !== sectionId));
    },
    [mutateSections]
  );

  const addItem = useCallback(
    (planId: string, sectionId: string, text: string) => {
      const item: ChecklistItem = { id: generateId(), text, completed: false };
      mutateSections(planId, (sections) =>
        sections.map((s) => (s.id === sectionId ? { ...s, items: [...s.items, item] } : s))
      );
    },
    [mutateSections]
  );

  const updateItem = useCallback(
    (planId: string, sectionId: string, itemId: string, text: string) => {
      mutateSections(planId, (sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, text } : i)) }
            : s
        )
      );
    },
    [mutateSections]
  );

  const toggleItem = useCallback(
    (planId: string, sectionId: string, itemId: string) => {
      mutateSections(planId, (sections) =>
        sections.map((s) =>
          s.id === sectionId
            ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, completed: !i.completed } : i)) }
            : s
        )
      );
    },
    [mutateSections]
  );

  const deleteItem = useCallback(
    (planId: string, sectionId: string, itemId: string) => {
      mutateSections(planId, (sections) =>
        sections.map((s) =>
          s.id === sectionId ? { ...s, items: s.items.filter((i) => i.id !== itemId) } : s
        )
      );
    },
    [mutateSections]
  );

  const getById = useCallback(
    (id: string) => plans.find((p) => p.id === id),
    [plans]
  );

  return {
    plans,
    addPlan,
    updatePlan,
    deletePlan,
    addSection,
    updateSection,
    deleteSection,
    addItem,
    updateItem,
    toggleItem,
    deleteItem,
    getById,
  };
}
