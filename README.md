# JobPilot

JobPilot is a full stack AI-powered job application platform for technical job seekers. A user signs in, completes a profile, uploads or generates a resume, searches for jobs, and gets AI-scored matches against their actual background. For roles they care about, JobPilot can research the employer's public website and build a focused application dossier with company context, stack signals, candidate-specific advantages, gaps to address, smart interview questions, and prep notes.

The app is based on the JavaScript Mastery YouTube course:
[How Senior Engineers Actually Build with AI in 2026 | Build a Full Stack Job Applications Platform](https://www.youtube.com/watch?v=9dKA2hq4vf0&t=10017s).

## What It Does

- Authenticates users with InsForge Google and GitHub OAuth.
- Stores profile, resume, job, run, and agent log data in InsForge.
- Uploads private resume PDFs and can extract profile data from them.
- Generates a clean resume PDF from the saved profile.
- Searches Adzuna for IT jobs by title and location.
- Scores each job with Gemini against the user's saved profile.
- Saves all discovered jobs with match score, reasoning, matched skills, and missing skills.
- Provides filtering, sorting, searching, pagination, and job detail pages.
- Researches companies with Browserbase and Stagehand, then saves a structured dossier.
- Shows dashboard stats, recent activity, and analytics charts from InsForge data.
- Captures the approved product events in PostHog.

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI | React 19, TypeScript, Tailwind CSS 4, shadcn-style component primitives |
| Backend | InsForge auth, database, storage, and server-side SDK |
| Job discovery | Adzuna API |
| AI matching and resume workflows | Google Gemini via `@google/generative-ai` |
| Company research browsing | Browserbase and Stagehand |
| Analytics | InsForge-derived dashboard data, PostHog product events, Recharts |
| PDF handling | `@react-pdf/renderer`, `pdf-parse` |
| Validation and utilities | Zod, strict TypeScript |

## High-Level Architecture

```text
                         +----------------------+
                         |      User Browser    |
                         |  Next.js React UI    |
                         +----------+-----------+
                                    |
                                    v
          +--------------------------------------------------+
          |              Next.js 16 App Router               |
          |                                                  |
          |  app/ pages                app/api/ route handlers|
          |  components/ UI            actions/ server actions|
          +------------+-------------------------+-----------+
                       |                         |
                       v                         v
          +------------------------+   +----------------------+
          | Server Actions         |   | Agent API Routes     |
          | profile save           |   | find jobs            |
          | auth mutations         |   | research company     |
          +-----------+------------+   +----------+-----------+
                      |                           |
                      v                           v
+-----------------------------+      +-----------------------------+
| InsForge                    |      | agent/                      |
| auth, database, storage     |<---->| adzuna, matcher, research   |
| profiles, jobs, logs        |      | research orchestration      |
+-------------+---------------+      +------+----------+-----------+
              ^                             |          |
              |                             |          |
              |                             v          v
              |                  +--------------+  +----------------+
              |                  | Adzuna API   |  | Gemini AI      |
              |                  | job listings |  | scoring/resume |
              |                  +--------------+  +----------------+
              |                                      |
              |                                      v
              |                           +------------------------+
              |                           | Browserbase + Stagehand|
              |                           | company site research  |
              |                           +------------------------+
              |
              v
       +-------------+
       | PostHog     |
       | product     |
       | events      |
       +-------------+
```

## Project Structure

```text
app/                 Next.js pages, layouts, and API routes
actions/             Server Actions for UI-triggered mutations
agent/               Job discovery, matching, and company research logic
components/          UI components grouped by product area
lib/                 Third-party clients, analytics helpers, and shared utilities
types/               Shared TypeScript domain types
database/            InsForge schema migration files
context/             Product, architecture, UI, and build documentation
```

## Core Data Flow

```text
Profile update:
User -> React form -> Server Action -> InsForge profiles/storage

Job search:
User -> /api/agent/find -> Adzuna -> Gemini match scoring -> InsForge jobs/logs

Company research:
User -> /api/agent/research -> Browserbase/Stagehand -> Gemini dossier -> InsForge jobs.company_research

Dashboard:
User -> /dashboard Server Component -> InsForge aggregates -> Recharts UI
```

## Environment Variables

Create `.env.local` with the platform keys used by the app:

```bash
NEXT_PUBLIC_INSFORGE_URL=
NEXT_PUBLIC_INSFORGE_ANON_KEY=
NEXT_PUBLIC_APP_URL=
BROWSERBASE_API_KEY=
BROWSERBASE_PROJECT_ID=
GEMINI_KEY=
ADZUNA_APP_ID=
ADZUNA_APP_KEY=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
```

`NEXT_PUBLIC_APP_URL` defaults to `http://localhost:3000` for local OAuth redirects when omitted. Older local setups may still use `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`; the app accepts it as a fallback for `NEXT_PUBLIC_POSTHOG_KEY`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful checks:

```bash
npm run lint
npm run build
```

## Implementation Notes

- Protected product routes are server-rendered and scoped to the authenticated InsForge user.
- Client components do not fetch database rows directly; data is read on the server and passed down.
- Agent operations are best effort: per-job and per-page failures are logged without crashing the full run.
- Adzuna searches are limited to IT jobs and skip duplicate source URLs for the current user.
- Dashboard charts are derived from InsForge `jobs` and `agent_logs`, while PostHog remains for product event capture.
- Tailwind CSS 4 tokens live in `app/globals.css`; components use project tokens rather than hardcoded colors.
