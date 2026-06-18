# Memory — Feature 16 Recent Activity Real Data

Last updated: 2026-06-18 23:50 SAST

## What was built

Feature 16 is implemented.

Updated `app/dashboard/page.tsx` so `/dashboard` now builds a real recent activity feed for the current user from InsForge DB data:

- Completed `agent_runs` become `Found X jobs for [jobTitle]` entries.
- Jobs with `company_research` become `Researched [company]` entries.
- Entries are merged, sorted newest first, and capped at 5 items.

Updated `components/dashboard/RecentActivity.tsx` so it accepts `activities` props instead of mock data and renders a minimal empty state when there is no activity.

Updated `context/progress-tracker.md` to mark Feature 16 complete and set Feature 17 as next.

Updated `context/ui-registry.md` to document the real-data activity timeline behavior and empty state.

## Decisions made

- Recent activity remains server-rendered in the `/dashboard` Server Component.
- Job search activity uses completed `agent_runs.completed_at`.
- Company research activity uses the existing success `agent_logs.created_at` for `Saved company research%` logs when present, with `jobs.found_at` as a fallback because `jobs` has no dedicated `researched_at` column.
- Search activity dots use `bg-info`; company research dots use `bg-success`.
- Analytics charts remain mock SVGs until Feature 17.

## Problems solved

- The existing schema did not have a research timestamp on `jobs`; using `agent_logs.created_at` avoids showing misleading research times in normal successful research flows.
- The sandbox still cannot bind the local Next.js dev server to `127.0.0.1:3000` without approval. User manually verified Feature 16 instead.

## Current state

Checks passed:

- `npx tsc --noEmit`
- `npm run lint`
- `git diff --check`
- `npm run build`
- Manual verification by the user

Current modified/untracked work:

- `app/dashboard/page.tsx`
- `components/dashboard/StatsBar.tsx`
- `components/dashboard/RecentActivity.tsx`
- `components/dashboard/AnalyticsCharts.tsx`
- `context/progress-tracker.md`
- `context/ui-registry.md`
- `memory.md`

## Next session starts with

Start Feature 17: Analytics Charts — PostHog Data. Wire the dashboard chart surfaces to real PostHog data for the current user:

- Jobs Found Over Time from `job_found` events over the last 30 days
- Match Score Distribution from `job_found.matchScore`
- Company Research Activity from `company_researched` events over the last 7 days

## Open questions

- Feature 17 may need current PostHog query/API documentation before implementation.
- Feature 17 may require adding Recharts only if still desired by the build plan; check approved dependencies and project rules before installing anything.
- Authenticated data verification still needs a signed-in test user with searches, saved jobs, company research, and PostHog events.
