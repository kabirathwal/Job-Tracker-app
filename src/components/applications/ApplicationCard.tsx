"use client";

import Link from "next/link";
import { JobApplication } from "@/lib/types";
import { formatDate, formatSalary } from "@/lib/utils";
import { Building2, DollarSign, Calendar } from "lucide-react";

interface ApplicationCardProps {
  application: JobApplication;
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  return (
    <Link href={`/applications/${application.id}`}>
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-3 hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-700 transition-all cursor-pointer group">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <p className="font-semibold text-sm text-gray-900 dark:text-slate-100 truncate group-hover:text-indigo-700 dark:group-hover:text-indigo-400">
              {application.role}
            </p>
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400 mt-0.5">
              <Building2 size={11} />
              <span className="truncate">{application.company}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500">
            <Calendar size={11} />
            {formatDate(application.dateApplied)}
          </div>
          {(application.salaryMin || application.salaryMax) && (
            <div className="flex items-center gap-0.5 text-xs text-gray-400 dark:text-slate-500">
              <DollarSign size={11} />
              {formatSalary(application.salaryMin, application.salaryMax)}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
