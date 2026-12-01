import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | JobTracker",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800 p-4 md:p-8">
      <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl p-6 md:p-8 text-sm text-slate-700 dark:text-slate-300 space-y-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Privacy Policy</h1>
        <p className="text-xs text-slate-400 dark:text-slate-500">Last updated: November 30, 2026</p>

        <p>
          JobTracker is a personal portfolio project. This page explains what data the app uses and how it is
          handled.
        </p>

        <h2 className="font-semibold text-slate-900 dark:text-slate-100">What the app collects</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>Google account info:</strong> when you sign in with Google, the app receives your name, email
            address, and profile picture. It does not access your Gmail, contacts, files, or any other Google data.
          </li>
          <li>
            <strong>Data you enter:</strong> job applications, notes, reminders, and plans you create in the app.
          </li>
          <li>
            <strong>Browser storage:</strong> a session cookie to keep you signed in, and your light/dark theme
            preference.
          </li>
        </ul>

        <h2 className="font-semibold text-slate-900 dark:text-slate-100">How it is stored and protected</h2>
        <p>
          Data is stored in a Supabase (PostgreSQL) database. Row Level Security ensures each account can only read
          and change its own data. The app is hosted on Vercel and served over HTTPS.
        </p>

        <h2 className="font-semibold text-slate-900 dark:text-slate-100">How it is used</h2>
        <p>
          Your data is used only to provide the app&apos;s features to you. It is not sold, shared with third
          parties for marketing, or used for advertising.
        </p>

        <h2 className="font-semibold text-slate-900 dark:text-slate-100">Deleting your data</h2>
        <p>
          You can delete your applications, notes, reminders, and plans in the app at any time. To have your
          account and all of its data removed, email the address below.
        </p>

        <h2 className="font-semibold text-slate-900 dark:text-slate-100">Contact</h2>
        <p>
          Questions or requests: <a className="text-indigo-600 hover:underline" href="mailto:kabirathwal@gmail.com">kabirathwal@gmail.com</a>
        </p>

        <p className="pt-2">
          <Link className="text-indigo-600 hover:underline" href="/login">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
