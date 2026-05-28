import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: "blue" | "purple" | "green" | "amber";
  suffix?: string;
}

const colorMap = {
  blue: { bg: "bg-blue-50", icon: "text-blue-600", value: "text-blue-700" },
  purple: { bg: "bg-purple-50", icon: "text-purple-600", value: "text-purple-700" },
  green: { bg: "bg-green-50", icon: "text-green-600", value: "text-green-700" },
  amber: { bg: "bg-amber-50", icon: "text-amber-600", value: "text-amber-700" },
};

export function StatsCard({ label, value, icon: Icon, color, suffix }: StatsCardProps) {
  const colors = colorMap[color];
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5 flex items-center gap-4">
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", colors.bg)}>
        <Icon size={22} className={colors.icon} />
      </div>
      <div>
        <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">{label}</p>
        <p className={cn("text-2xl font-bold", colors.value)}>
          {value}
          {suffix && <span className="text-sm font-semibold ml-0.5">{suffix}</span>}
        </p>
      </div>
    </div>
  );
}
