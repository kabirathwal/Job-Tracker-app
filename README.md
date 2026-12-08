# Job Tracker

[![CI](https://github.com/kabirathwal/Job-Tracker-app/actions/workflows/ci.yml/badge.svg)](https://github.com/kabirathwal/Job-Tracker-app/actions/workflows/ci.yml)

Full-stack job tracking web app: track applications, reminders, notes and plans, with each user's data stored in Supabase behind Google sign-in.

**Live app:** https://job-tracker-app-azure-delta.vercel.app/login (sign in with any Google account; your data is visible only to you)

## Screenshots

![Dashboard with stats, status breakdown, and upcoming reminders](docs/screenshots/dashboard.png)

![Applications Kanban board](docs/screenshots/kanban.png)

![Reminders page](docs/screenshots/reminders.png)

---

## How it works

* **Browser:** a Next.js (App Router) app with React client components. Pages read and write data directly with the Supabase JavaScript client, using only the public anon key.
* **Sign-in:** Google OAuth through Supabase Auth. The session is kept in cookies, and a Next.js proxy ([src/proxy.ts](src/proxy.ts)) checks it on every request, redirects signed-out users to the login page and sets the Content-Security-Policy.
* **Database:** Supabase PostgreSQL. Row Level Security limits every row to its owner, so access control is enforced by the database, not the browser. Constraints in [schema.sql](schema.sql) back up the form validation.
* **Deployment:** Vercel builds and deploys `main` automatically; GitHub Actions runs the audit, lint, tests and build on every push and pull request.

---

## Tech Stack

Frontend:

* Next.js
* React
* TypeScript
* Tailwind CSS
* Recharts (charts)
* dnd-kit (drag and drop)
* Zod and React Hook Form (form validation)

Backend/Cloud:

* Supabase
* PostgreSQL
* Google OAuth

Testing:

* Vitest, PGlite (PostgreSQL in WebAssembly) and jsdom; see [Tests](#tests)

Deployment:

* Vercel

CI/CD:

* GitHub Actions runs on every push and pull request: dependency audit (`npm audit --audit-level=high`, fails on any high or critical vulnerability), lint, tests and a production build
* Continuous Deployment (CD) handled through Vercel GitHub integration
* Dependabot security updates automatically open pull requests for vulnerable dependencies
* GitHub Actions are pinned to commit SHAs, with weekly Dependabot updates

---

## Features

* Google OAuth sign-in, with each user's data in a cloud PostgreSQL database
* Row Level Security (RLS) on every table: users can only access their own data ([policies.sql](policies.sql))
* Dashboard with stats cards (total applied, active interviews, offers, response rate), a status donut chart, upcoming reminders and recent applications
* Applications on a drag-and-drop Kanban board or in a list view, with search, status filters and sorting
* Per-application detail pages with one-click status changes, auto-saving notes and linked reminders
* Reminders grouped into overdue, today and upcoming, with snooze and dismiss, a banner for due and overdue reminders, and browser notifications for reminders due today while the app is open
* Notes page with saved notes and an auto-saving scratch pad
* Plans with checklist sections and a completion percentage
* Privacy policy page
* Dark mode, toast notifications and a responsive layout with a mobile navigation bar

---

## Security

* **Row Level Security** on every table: each user can only read and change their own rows ([policies.sql](policies.sql))
* **Server-side auth checks:** a Next.js proxy verifies the session with Supabase on every request and redirects signed-out users to login
* **Data integrity in the database:** a reminder can only link to one of its owner's applications (composite foreign key; foreign key checks bypass RLS), status values and salaries are checked, and deleting an account deletes its rows ([schema.sql](schema.sql))
* **Input validation:** forms are validated with zod; job URLs must be http(s), enforced in the form and by a database check constraint (blocks `javascript:` links); salaries must be whole numbers with max at least min
* **Content-Security-Policy:** a per-request nonce on every script (set in the proxy), so injected scripts don't run; the browser can only connect to the app and its Supabase project, and the app can't be framed
* **Security headers:** X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy on every response
* **Dependency scanning:** `npm audit` runs in CI and fails the build on high or critical vulnerabilities; Dependabot security updates open PRs for vulnerable dependencies
* **Secret protection:** no secrets in the repo (`.env` and `.env.local` are git-ignored); GitHub secret scanning with push protection is enabled
* **Protected main branch:** changes go through pull requests that must pass CI
* **Protected deployments:** only the production domain is public; preview and older deployments require Vercel authentication

---

## Instructions

Requires Node.js 22.12 or newer (the version CI uses; the test tools need it), a Supabase project, and a Google Cloud OAuth client.

1. Clone the repository

```bash
git clone https://github.com/kabirathwal/Job-Tracker-app.git
cd Job-Tracker-app
```

2. Install dependencies

```bash
npm ci
```

3. Create a `.env.local` file

```bash
cp .env.example .env.local
```

Fill in both values from Supabase → Project Settings → API:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Use the project URL only (no `/rest/v1/` on the end) and the anon/public key, never the service_role key.

4. Set up the database

In the Supabase SQL Editor, run [`schema.sql`](schema.sql) to create the tables and constraints, then run [`policies.sql`](policies.sql) to enable Row Level Security.

A database created before Dec 2026 needs [`migrations/001_hardening.sql`](migrations/001_hardening.sql) and then `policies.sql` instead of `schema.sql`.

5. Set up Google sign-in

* In Google Cloud Console, create an OAuth client ID (Web application) with this authorized redirect URI: `https://your-project-ref.supabase.co/auth/v1/callback`
* In Supabase → Authentication → Sign In / Providers → Google, enable Google and paste the client ID and secret
* In Supabase → Authentication → URL Configuration, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs

6. Run the development server

```bash
npm run dev
```

7. Open the application

```text
http://localhost:3000
```

---

## Tests

```bash
npm test
```

* **Row Level Security** ([tests/rls.test.ts](tests/rls.test.ts)): runs `schema.sql`, `policies.sql` and the migration in [PGlite](https://pglite.dev) (PostgreSQL in WebAssembly) with a small stand-in for Supabase's auth schema and roles, then checks as two signed-in users and a signed-out one that nobody can read, change, delete or create another user's rows in any table. Also covers the reminder-to-application link, account deletion and the check constraints. No Supabase project or network is needed.
* **Form validation** ([tests/validation.test.ts](tests/validation.test.ts)): the application form's zod schema, including unsafe job URLs (`javascript:`, `data:`) and salary rules.
* **Reminder notifications** ([tests/notifications.test.ts](tests/notifications.test.ts)): which reminders notify, including snoozed ones.
* **Checklist saves** ([tests/latestWriteQueue.test.ts](tests/latestWriteQueue.test.ts)): a plan's checklist is saved one write at a time, newest last, so quick changes can't be overwritten by an older save.
* **Detail-page edits** ([tests/detailPages.test.tsx](tests/detailPages.test.tsx)): renders the application and plan pages in jsdom with in-memory data and checks that edits start from the current values and don't undo earlier changes.

Other pages and Google sign-in aren't covered by automated tests; they're checked by hand.

---

## Project structure

```text
src/app/                 pages (dashboard, applications, notes, reminders, plans, login, privacy) and the OAuth callback route
src/components/          UI components, grouped by page
src/hooks/               data hooks that read and write Supabase (applications, notes, reminders, plans, notifications)
src/lib/                 shared code: validation, CSP, types, Supabase clients, utilities
src/proxy.ts             session check, redirects and Content-Security-Policy on every request
schema.sql               tables, constraints and indexes
policies.sql             Row Level Security policies
migrations/              upgrade for databases created before Dec 2026
tests/                   Vitest tests (RLS, validation, notifications, checklist saves, detail pages)
docs/screenshots/        README screenshots
.github/                 CI workflow and Dependabot config
```

---

## AI-Assisted Development

This project was developed using AI-assisted workflows with Claude Code and Cursor for implementation, debugging, UI iteration, deployment, and cloud integration workflows.

All authentication, database integration, debugging, and deployment decisions were manually reviewed and validated.
