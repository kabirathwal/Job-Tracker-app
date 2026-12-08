"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Briefcase, StickyNote, Bell, ClipboardList, Sun, Moon, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "@/components/auth/AuthProvider";

const navItems = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/applications", label: "Jobs", icon: Briefcase },
  { href: "/notes", label: "Notes", icon: StickyNote },
  { href: "/reminders", label: "Alerts", icon: Bell },
  { href: "/plans", label: "Plans", icon: ClipboardList },
];

export function MobileNav() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const { signOut } = useAuth();
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-800/95 backdrop-blur border-t border-slate-200 dark:border-slate-700 z-30 flex safe-area-inset-bottom">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors",
              active ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500"
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
      <button
        onClick={toggle}
        aria-label="Toggle dark mode"
        className="flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-slate-400 dark:text-slate-500 transition-colors"
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        Theme
      </button>
      <button
        onClick={signOut}
        aria-label="Sign out"
        className="flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-slate-400 dark:text-slate-500 transition-colors"
      >
        <LogOut size={20} />
        Sign out
      </button>
    </nav>
  );
}
