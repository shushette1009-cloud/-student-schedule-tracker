<<<<<<< HEAD
# Student Schedule Tracker

A mobile-friendly web application for college students to organize class schedules, subjects, and assignment deadlines.

**SDG alignment:** SDG 4 – Quality Education  
**Target community:** College students  
**Stack:** React + Vite, Express.js, Supabase, Vercel

## Features

- Dashboard overview of today's classes, active assignments, and task progress
- Weekly class schedule with add, edit, and delete actions
- Subject management
- Assignment management with due date, priority, and status
- Search and status filters
- Student profile editing
- Responsive layout for mobile and desktop
- Supabase email/password authentication and per-user row-level security when configured
- Demo mode with sample data when Supabase environment variables are not configured

## Run locally

1. Install Node.js 18 or newer.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and add your Supabase project URL and anon key if you want real accounts and cloud storage. Without these values, the app opens in demo mode with sample data.
4. Start the frontend:

   ```bash
   npm run dev
   ```

5. In another terminal, start the Express API:

   ```bash
   npm run server
   ```

6. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Configure Supabase

1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy the Project URL and anon/public key from Project Settings → API.
4. Put them in `.env`:

   ```env
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   VITE_API_URL=http://localhost:4000
   ```

5. Restart the Vite server. Create an account from the sign-in screen.

The app uses Supabase Auth and Row Level Security. Never put a Supabase service-role key in frontend environment variables.

## Deployment

### Frontend on Vercel

1. Push this project to a public GitHub repository.
2. Import the repository in Vercel.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel environment variables.
5. Deploy, then add the Vercel URL to Supabase Auth → URL Configuration (Site URL and redirect URLs).

### Express API

The included Express API is a small health/info service. Deploy it separately to a Node-compatible host and set `VITE_API_URL` to its public URL if you later connect frontend features to it. The Vercel frontend can be deployed independently.

## Project structure

```text
student-schedule-tracker/
├── src/
│   ├── lib/supabase.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── server/index.js
├── supabase/schema.sql
├── api.http
├── PROMPT_LOG.md
└── README.md
```

## Project plan

1. Identify the problem faced by college students in managing academic schedules.
2. Plan the user interface and required features.
3. Design the Supabase database tables and relationships.
4. Build the responsive React interface.
5. Add subject, class schedule, and assignment management.
6. Configure Supabase authentication and database security.
7. Add the Express API health and information endpoints.
8. Test core flows on desktop and mobile screen sizes.
9. Push the code to GitHub and deploy the frontend to Vercel.
10. Record a 2–3 minute walkthrough and a 60-second lightning demo.

## ERD

```mermaid
erDiagram
  AUTH_USERS ||--o{ SUBJECTS : owns
  AUTH_USERS ||--o{ CLASS_SCHEDULES : owns
  AUTH_USERS ||--o{ ASSIGNMENTS : owns
  SUBJECTS ||--o{ CLASS_SCHEDULES : schedules

  AUTH_USERS {
    uuid id PK
    string email
  }
  SUBJECTS {
    uuid id PK
    uuid user_id FK
    string name
    string code
    string instructor
    string room
    string color
  }
  CLASS_SCHEDULES {
    uuid id PK
    uuid user_id FK
    uuid subject_id FK
    string day
    time start_time
    time end_time
    string room
  }
  ASSIGNMENTS {
    uuid id PK
    uuid user_id FK
    string title
    string subject
    date due_date
    string priority
    string status
    string notes
  }
```

## Sample JSON

```json
{
  "title": "Create responsive landing page",
  "subject": "Web Development",
  "due_date": "2027-01-05",
  "priority": "High",
  "status": "In Progress",
  "notes": "Finish mobile navigation and hero section."
}
```

## API test results

Run `npm run server`, then use the requests in `api.http`. Expected health response:

```json
{
  "status": "ok",
  "app": "Student Schedule Tracker"
}
```

Record your actual test date and response in your submission after testing.
=======
# -student-schedule-tracker
>>>>>>> 1f6b3685e9064b56361efd8731e226958842875f
