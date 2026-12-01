# Job Tracker

Full-stack job tracking web application that allows users to manage job applications, reminders, notes, and planning workflows through authenticated cloud-backed accounts with persistent database storage.

LIVE APPLICATION: https://job-tracker-app-azure-delta.vercel.app/login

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
* Continuous Deployment (CD) handled through Vercel GitHub integration

---

## Features

* Google OAuth authentication
* Persistent cloud database storage
* Row Level Security (RLS) on every table: users can only access their own data ([policies.sql](policies.sql))
* Dashboard analytics (stats cards, donut chart, activity timeline)
* Job application tracking dashboard
* Drag-and-drop Kanban board
* Kanban and list application views
* Search and sorting functionality
* Per-application detail pages with notes
* Reminder tracking with snooze support
* Notes and planning pages
* Plans with checklist sections
* Dark mode support
* Toast notifications
* Responsive UI

---
## Security

* **Row Level Security** on every table: each user can only read and change their own rows ([policies.sql](policies.sql))
* **Server-side auth checks:** a Next.js proxy verifies the session with Supabase on every request and redirects signed-out users to login
* **Input validation:** forms are validated with zod; job URLs must be http(s), enforced in the form and by a database check constraint (blocks `javascript:` links)
* **Security headers:** X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy on every response
* **Dependency scanning:** `npm audit` runs in CI and fails the build on high or critical vulnerabilities; Dependabot security updates open PRs for vulnerable dependencies
* **Secret protection:** no secrets in the repo (`.env.local` is git-ignored); GitHub secret scanning with push protection is enabled
* **Protected main branch:** changes go through pull requests that must pass CI
* **Protected deployments:** only the production domain is public; preview and older deployments require Vercel authentication

---

## Instructions

1. Clone the repository

```bash
git clone https://github.com/kabirathwal/Job-Tracker-app.git
cd Job-Tracker-app
```

2. Install dependencies

```bash
npm install
```

3. Create a `.env.local` file

```env
NEXT_PUBLIC_SUPABASE_URL=

NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

4. Configure Supabase authentication and database tables

* Enable Google OAuth in Supabase
* Add redirect URLs
* Create the required database tables in the Supabase dashboard:

  * applications
  * reminders
  * notes
  * plans
  * global_notes

* Run `policies.sql` in the Supabase SQL Editor to enable Row Level Security on every table

5. Run development server

```bash
npm run dev
```

6. Open the application

```text
http://localhost:3000
```

---

## AI-Assisted Development

This project was developed using AI-assisted workflows with Claude Code and Cursor for implementation, debugging, UI iteration, deployment, and cloud integration workflows.

All authentication, database integration, debugging, and deployment decisions were manually reviewed and validated.
