"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { ReminderBannerWrapper } from "@/components/reminders/ReminderBannerWrapper";

// Public pages (login, privacy) render on their own; every other page gets the app navigation.
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/login" || pathname === "/privacy") return <>{children}</>;

  return (
    <>
      <Sidebar />
      <main className="md:ml-60 min-h-screen pb-20 md:pb-0">
        <ReminderBannerWrapper />
        <div className="p-4 md:p-8">{children}</div>
      </main>
      <MobileNav />
    </>
  );
}
