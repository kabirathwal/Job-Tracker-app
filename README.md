# JobTracker

Full-stack job tracking web application that allows users to manage job applications, reminders, notes, and planning workflows through authenticated cloud-backed accounts with persistent database storage.

LIVE APPLICATION: https://job-tracker-3nkf7jzpv-kabir-athwal-s-projects.vercel.app

TECH STACK:

Frontend:
* Next.js
* React
* TypeScript
* Tailwind CSS

Backend/Cloud:
* Supabase
* PostgreSQL
* Google OAuth

Deployment:
* Vercel

FEATURES:
* Google OAuth authentication
* Persistent cloud database storage
* Secure Row Level Security (RLS) policies
* Job application tracking dashboard
* Kanban and list application views
* Search and sorting functionality
* Reminder tracking
* Notes and planning pages
* Dark mode support
* Toast notifications
* Responsive UI

SCREENSHOTS:

### Dashboard

---

### Applications

---

### Dark Mode

---

INSTRUCTIONS:

1. Clone the repository

```bash id="pkh84a"
git clone https://github.com/kabirathwal/Job-Tracker-app.git
cd Job-Tracker-app
```

2. Install dependencies

```bash id="z8fj1g"
npm install
```

3. Create a .env.local file

```env id="7rj8oe"
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

4. Configure Supabase authentication and database tables

* Enable Google OAuth in Supabase
* Add redirect URLs
* Run the SQL schema provided in the project setup

5. Run development server

```bash id="4dcs8r"
npm run dev
```

6. Open the application

http://localhost:3000

AI-ASSISTED DEVELOPMENT:

This project was developed using AI-assisted workflows with Claude Code and Cursor for implementation, debugging, UI iteration, deployment, and cloud integration workflows.

All authentication, database integration, debugging, and deployment decisions were manually reviewed and validated.
