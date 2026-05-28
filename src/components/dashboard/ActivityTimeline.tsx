import Link from "next/link";
import { JobApplication } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/applications/StatusBadge";
import { Building2 } from "lucide-react";

interface Props {
  applications: JobApplication[];
}

export function ActivityTimeline({ applications }: Props) {
  if (applications.length === 0) {
    return <p className="text-sm text-gray-400 dark:text-slate-500 py-4">No applications yet.</p>;
  }

  return (
    <div className="divide-y divide-gray-50 dark:divide-slate-700">
      {applications.map((app) => (
        <Link
          key={app.id}
          href={`/applications/${app.id}`}
          className="flex items-center justify-between py-3 gap-4 hover:bg-gray-50 dark:hover:bg-slate-700 -mx-2 px-2 rounded-lg transition-colors group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center shrink-0">
              <Building2 size={14} className="text-gray-500 dark:text-slate-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate group-hover:text-indigo-700 dark:group-hover:text-indigo-400">
                {app.role}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{app.company}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <StatusBadge status={app.status} size="sm" />
            <span className="text-xs text-gray-400 dark:text-slate-500 hidden sm:block">{formatDate(app.dateApplied)}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
