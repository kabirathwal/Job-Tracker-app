# Job Tracker

[![CI](https://github.com/kabirathwal/Job-Tracker-app/actions/workflows/ci.yml/badge.svg)](https://github.com/kabirathwal/Job-Tracker-app/actions/workflows/ci.yml)

Full-stack job tracking web app: track applications, reminders, notes and plans, with each user's data stored in Supabase behind Google sign-in.

**Live app:** https://job-tracker-app-azure-delta.vercel.app/login

## Screenshots

![Dashboard with stats, status breakdown, and upcoming reminders](docs/screenshots/dashboard.png)

![Applications Kanban board](docs/screenshots/kanban.png)

![Reminders page](docs/screenshots/reminders.png)

---
## Tech Stack

Frontend:

* Next.js
* React
* TypeScript
* Tailwind CSS
* Recharts
* dnd-kit

Backend/Cloud:

* Supabase
* PostgreSQL
* Google OAuth

Deployment:

* Vercel

CI/CD:

* GitHub Actions used for Continuous Integration (CI)
* Dependency audit (`npm audit --audit-level=high`) on every push and pull request; the build fails on any high or critical vulnerability
* Automated linting and production build validation on push/pull request
* Dependabot security updates automatically open pull requests for vulnerable dependencies
* GitHub Actions are pinned to commit SHAs, with weekly Dependabot updates
* Continuous Deployment (CD) handled through Vercel GitHub integration
* Automated tests (Vitest) run in CI on every push and pull request; see [Tests](#tests)

---

## Features

* Google OAuth sign-in, with each user's data in a cloud PostgreSQL database
* Row Level Security (RLS) on every table: users can only access their own data ([policies.sql](policies.sql))
* Dashboard with stats cards, a status donut chart and an activity timeline
* Applications on a drag-and-drop Kanban board or in a list view, with search and sorting
* Per-application detail pages with notes
* Reminders with snooze support
* Notes page, and plans with checklist sections
* Privacy policy page
* Dark mode, toast notifications and a responsive layout

---
## Security

* **Row Level Security** on every table: each user can only read and change their own rows ([policies.sql](policies.sql))
* **Server-side auth checks:** a Next.js proxy verifies the session with Supabase on every request and redirects signed-out users to login
* **Data integrity in the database:** a reminder can only link to one of its owner's applications (composite foreign key; foreign key checks bypass RLS), status values and salaries are checked, and deleting an account deletes its rows ([schema.sql](schema.sql))
* **Input validation:** forms are validated with zod; job URLs must be http(s), enforced in the form and by a database check constraint (blocks `javascript:` links); salaries must be whole numbers with max at least min
* **Content-Security-Policy:** a per-request nonce on every script (set in the proxy), so injected scripts don't run; the browser can only connect to the app and its Supabase project, and the app can't be framed
* **Security headers:** X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy on every response
* **Dependency scanning:** `npm audit` runs in CI and fails the build on high or critical vulnerabilities; Dependabot security updates open PRs for vulnerable dependencies
* **Secret protection:** no secrets in the repo (`.env.local` is git-ignored); GitHub secret scanning with push protection is enabled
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

## AI-Assisted Development

This project was developed using AI-assisted workflows with Claude Code and Cursor for implementation, debugging, UI iteration, deployment, and cloud integration workflows.

All authentication, database integration, debugging, and deployment decisions were manually reviewed and validated.
