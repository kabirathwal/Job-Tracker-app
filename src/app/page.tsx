"use client";

import { useState } from "react";
import { Plus, Briefcase, TrendingUp, Trophy, BarChart2, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { useApplications } from "@/hooks/useApplications";
import { useReminders } from "@/hooks/useReminders";
import { ApplicationForm } from "@/components/applications/ApplicationForm";
import { StatusDonutChart } from "@/components/dashboard/StatusDonutChart";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { UpcomingReminders } from "@/components/dashboard/UpcomingReminders";
import { JobApplication } from "@/lib/types";
import Link from "next/link";

interface StatCardProps {
  label: string;
  value: number | string;
  suffix?: string;
  icon: React.ReactNode;
  gradient: string;
  iconBg: string;
}

function StatCard({ label, value, suffix, icon, gradient, iconBg }: StatCardProps) {
  return (
    <div className={`rounded-2xl p-5 text-white shadow-md ${gradient}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-white/80 mb-1">{label}</p>
          <p className="text-3xl font-bold">
            {value}{suffix && <span className="text-xl font-semibold ml-0.5">{suffix}</span>}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { applications, addApplication, stats, recentApplications } = useApplications();
  const { nextReminders } = useReminders();
  const [formOpen, setFormOpen] = useState(false);

  const handleAdd = (data: Omit<JobApplication, "id" | "createdAt" | "updatedAt" | "notes">) => {
    addApplication(data);
    toast.success("Application added!");
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Welcome back — here&apos;s your job search overview</p>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-200 transition-all hover:shadow-lg hover:shadow-indigo-200"
        >
          <Plus size={16} />
          Add Application
        </button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Applied"
          value={stats.total}
          icon={<Briefcase size={18} className="text-blue-600" />}
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
          iconBg="bg-white/20"
        />
        <StatCard
          label="Active Interviews"
          value={stats.activeInterviews}
          icon={<TrendingUp size={18} className="text-violet-600" />}
          gradient="bg-gradient-to-br from-violet-500 to-violet-600"
          iconBg="bg-white/20"
        />
        <StatCard
          label="Offers"
          value={stats.offers}
          icon={<Trophy size={18} className="text-emerald-600" />}
          gradient="bg-gradient-to-br from-emerald-500 to-emerald-600"
          iconBg="bg-white/20"
        />
        <StatCard
          label="Response Rate"
          value={stats.responseRate}
          suffix="%"
          icon={<BarChart2 size={18} className="text-amber-600" />}
          gradient="bg-gradient-to-br from-amber-500 to-orange-500"
          iconBg="bg-white/20"
        />
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Donut chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">Status Breakdown</h2>
            <Link href="/applications" className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 font-medium">
              View all <ChevronRight size={13} />
            </Link>
          </div>
          <StatusDonutChart applications={applications} />
        </div>

        {/* Reminders */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">Reminders</h2>
            <Link href="/reminders" className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 font-medium">
              View all <ChevronRight size={13} />
            </Link>
          </div>
          <UpcomingReminders reminders={nextReminders} />
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Recent Applications</h2>
          <Link href="/applications" className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 font-medium">
            View all <ChevronRight size={13} />
          </Link>
        </div>
        <ActivityTimeline applications={recentApplications} />
      </div>

      <ApplicationForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleAdd} />
    </div>
  );
}
