"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  StickyNote,
  Bell,
  ClipboardList,
  Sun,
  Moon,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "@/components/auth/AuthProvider";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: Briefcase },
  { href: "/notes", label: "Notes", icon: StickyNote },
  { href: "/reminders", label: "Reminders", icon: Bell },
  { href: "/plans", label: "Plans", icon: ClipboardList },
];

export function Sidebar() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const { user, signOut } = useAuth();

  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 py-6 px-4 fixed left-0 top-0 z-20">
      {/* Logo */}
      <div className="px-2 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-sm">
            <Briefcase size={17} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-none">JobTracker</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Job Search Dashboard</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 mb-2">Menu</p>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-violet-900/30 dark:to-indigo-900/30 text-indigo-700 dark:text-indigo-300 shadow-sm border border-indigo-100 dark:border-indigo-800"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100"
              )}
            >
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center",
                active ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
              )}>
                <Icon size={15} />
              </div>
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-2 pt-4 border-t border-slate-100 dark:border-slate-700 space-y-2">
        {/* Theme toggle */}
        <button
          onClick={toggle}
          aria-label="Toggle dark mode"
          className="w-full flex items-center gap-2 p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          <span className="text-xs font-medium">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
        </button>
        {/* User info + logout */}
        <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-900">
          <div className="w-2 h-2 rounded-full bg-green-500 shrink-0"></div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex-1">{user?.email ?? "Signed in"}</p>
          <button
            onClick={signOut}
            aria-label="Sign out"
            className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors shrink-0"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}
