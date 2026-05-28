import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { ReminderBannerWrapper } from "@/components/reminders/ReminderBannerWrapper";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "JobTracker",
  description: "Track your job search, applications, and career plans",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('jst_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body>
        <AuthProvider>
        <ThemeProvider>
          <Sidebar />
          <main className="md:ml-60 min-h-screen pb-20 md:pb-0">
            <ReminderBannerWrapper />
            <div className="p-4 md:p-8">{children}</div>
          </main>
          <MobileNav />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontSize: "13px",
                borderRadius: "12px",
                padding: "12px 16px",
                boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
              },
            }}
          />
        </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
