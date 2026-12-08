"use client";

import { useState } from "react";
import {
  CollisionDetection,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { JobApplication, ApplicationStatus } from "@/lib/types";
import { STATUS_ORDER } from "@/lib/constants";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanCardContent } from "./KanbanCard";

interface KanbanBoardProps {
  applications: JobApplication[];
  onStatusChange: (id: string, status: ApplicationStatus) => void;
}

// Columns are the only drop targets. Use the column under the pointer; if the pointer
// is between columns (or the keyboard is used), fall back to the column the card overlaps most.
const collisionDetection: CollisionDetection = (args) => {
  const underPointer = pointerWithin(args);
  return underPointer.length > 0 ? underPointer : rectIntersection(args);
};

export function KanbanBoard({ applications, onStatusChange }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const activeApplication = applications.find((a) => a.id === activeId);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const newStatus = over.id as ApplicationStatus;
    const current = applications.find((a) => a.id === active.id);
    if (STATUS_ORDER.includes(newStatus) && current && current.status !== newStatus) {
      onStatusChange(String(active.id), newStatus);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_ORDER.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            applications={applications.filter((a) => a.status === status)}
          />
        ))}
      </div>
      {/* The dragged card follows the pointer above every column instead of being clipped by its own. */}
      <DragOverlay dropAnimation={null}>
        {activeApplication && <KanbanCardContent application={activeApplication} dragging />}
      </DragOverlay>
    </DndContext>
  );
}
