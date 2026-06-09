# Memory — Feature 04 Database Schema

Last updated: 2026-06-09 21:46 SAST

## What was built

- Completed Feature 04 in the connected InsForge backend.
- Created `profiles`, `agent_runs`, `jobs`, and `agent_logs` with defaults, checks, ownership-aware foreign keys, query indexes, and an automatic `profiles.updated_at` trigger.
- Enabled RLS on all four tables with authenticated-user CRUD policies based on `auth.uid()`.
- Created the private `resumes` storage bucket.
- Added the reproducible migration at `database/migrations/001_feature_04_schema.sql`.
- Added `profiles.resume_pdf_key` to preserve the InsForge object key needed for private download/delete operations.
- Updated `context/architecture.md`, `context/progress-tracker.md`, and `context/ui-registry.md`.

## Decisions made

- The schema follows `architecture.md`; out-of-scope resume-tailoring fields were not added.
- `profiles.id` is the InsForge auth user ID, and deleting a profile cascades through all owned records.
- Jobs survive deletion of an agent run by setting only `jobs.run_id` to null.
- Composite foreign keys enforce that runs, jobs, and logs belong to the same user, independently of RLS.
- Stable enum-like values and numeric ranges are enforced with database checks.
- Storage remains managed by InsForge's private-bucket authentication rather than adding RLS to internal `storage.objects`; application code must use `{user_id}/...` keys.

## Problems solved

- InsForge's raw SQL MCP rejects explicit transaction-control statements, so the checked-in migration intentionally omits `BEGIN` and `COMMIT`.
- Verified that the backend uses `auth.uid()`, an `authenticated` role subject to RLS, and a trusted `project_admin` role that bypasses RLS.
- Integrity probes confirmed that cross-user run/job relationships and match scores outside 0-100 are rejected. All probe data was removed.
- The sandboxed build could not fetch Inter from Google Fonts; rerunning with approved network access passed.

## Current state

- Features 01 Homepage, 02 Auth, 03 PostHog Initialization, and 04 Database Schema are complete.
- The connected backend has all four tables, 16 CRUD RLS policies, the planned indexes and constraints, and a private `resumes` bucket.
- Backend tables are empty; no test fixtures remain.
- ESLint, strict TypeScript, `git diff --check`, and the Next.js production build pass.
- The worktree remains intentionally dirty with earlier homepage/auth/PostHog work. Do not revert unrelated changes.

## Next session starts with

Run `/remember restore`, confirm this state, then run `/architect` for Feature 05 Profile Page — Full UI. Build the complete profile page with mock data only, following the supplied profile design and existing UI registry.

## Open questions

- Token-level two-user RLS isolation still needs an authenticated integration test because the InsForge admin SQL endpoint blocks role/JWT impersonation.
- A test account is still needed for complete OAuth consent, PostHog authenticated identity, and logout-reset browser verification.
- `AGENTS.md` requires Tailwind 3.4 while the installed project and UI context use Tailwind 4; resolve this conflict before implementing Feature 05 UI.
