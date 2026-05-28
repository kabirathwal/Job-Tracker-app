"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { JobApplication, ApplicationStatus } from "@/lib/types";
import { STATUS_ORDER } from "@/lib/constants";
import { StatusBadge } from "@/components/applications/StatusBadge";

const CHART_COLORS: Record<string, string> = {
  "Applied/Waiting": "#3b82f6",
  "Phone Screen": "#a855f7",
  Interview: "#f59e0b",
  Offer: "#22c55e",
  Rejected: "#ef4444",
  Ghosted: "#9ca3af",
};

interface Props {
  applications: JobApplication[];
}

export function StatusDonutChart({ applications }: Props) {
  const data = STATUS_ORDER.map((status) => ({
    name: status,
    value: applications.filter((a) => a.status === status).length,
  })).filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-gray-400 dark:text-slate-500">
        No data yet
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row items-center gap-6">
      <div className="w-48 h-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={76}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={CHART_COLORS[entry.name]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [
                `${value} (${Math.round((Number(value) / applications.length) * 100)}%)`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2">
            <StatusBadge status={entry.name as ApplicationStatus} size="sm" />
            <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
