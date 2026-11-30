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
* Dependabot opens weekly update pull requests for npm packages and GitHub Actions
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
