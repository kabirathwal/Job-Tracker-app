"use client";

import { ApplicationStatus } from "@/lib/types";
import { STATUS_COLORS, STATUS_ORDER } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

interface StatusPickerProps {
  status: ApplicationStatus;
  onChange: (status: ApplicationStatus) => void;
  size?: "sm" | "md";
}

export function StatusPicker({ status, onChange, size = "md" }: StatusPickerProps) {
  const colors = STATUS_COLORS[status];

  return (
    <div className="relative inline-flex items-center">
      <span className={cn(
        "absolute left-2 w-1.5 h-1.5 rounded-full pointer-events-none",
        colors.dot
      )} />
      <select
        value={status}
        onChange={(e) => onChange(e.target.value as ApplicationStatus)}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "appearance-none cursor-pointer font-medium rounded-full border-0 outline-none",
          "focus:ring-2 focus:ring-offset-1 focus:ring-indigo-400",
          "transition-colors",
          colors.bg,
          colors.text,
          size === "sm"
            ? "pl-5 pr-6 py-0.5 text-xs"
            : "pl-5 pr-7 py-1 text-xs"
        )}
      >
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <ChevronDown
        size={11}
        className={cn("absolute right-1.5 pointer-events-none", colors.text)}
      />
    </div>
  );
}
