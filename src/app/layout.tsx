import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "JobTracker",
  description: "Track your job search, applications, and career plans",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Set by the proxy for the Content-Security-Policy. Reading headers also renders every
  // page per request, which a per-request nonce needs.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('jst_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body>
        <AuthProvider>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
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
