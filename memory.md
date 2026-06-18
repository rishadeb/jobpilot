# Memory — Feature 10 Adzuna Job Discovery

Last updated: 2026-06-10 23:45 SAST

## What was built

- Completed Feature 10 with authenticated `POST /api/agent/find`, a typed Adzuna client, Gemini job matcher, and resilient discovery orchestration.
- Added `agent/adzuna.ts`, `agent/matcher.ts`, `lib/adzuna.ts`, `lib/utils.ts`, `types/jobs.ts`, and `app/api/agent/find/route.ts`.
- Wired `components/find-jobs/SearchControls.tsx` to submit real searches with validation, loading, success, and error states while leaving the mock jobs table in place for Feature 11.
- Added run creation/finalization, user-scoped duplicate prevention, two-at-a-time scoring, per-listing failure logs, job persistence, and `job_search_started` / `job_found` PostHog capture.
- Updated the architecture, build plan, code standards, library guidance, UI registry, project overview, and progress tracker.

## Decisions made

- Job matching uses the existing `@google/generative-ai` dependency with `gemini-2.5-flash-lite` and `GEMINI_KEY`; GPT-4o remains reserved for the later company-research feature.
- Country routing supports only `us`, `gb`, `ca`, and `au`. Explicit location signals select a market; ambiguous or empty locations such as `Remote` default to `us`.
- Discovery requires `profiles.is_complete = true` and uses only persisted profile data.
- Runs are best effort: individual scoring or insert failures do not stop remaining listings. A legitimate zero-result or all-duplicate run completes successfully; a run with processable jobs but zero saves fails.
- Duplicate prevention is application-level by user and Adzuna `source_url`; no schema migration was added.
- `MATCH_THRESHOLD` remains the single shared constant in `lib/utils.ts` at 70.

## Problems solved

- Adzuna response data is narrowed from `unknown` before use, and search requests always include `category=it-jobs`, request 10 results, and omit `where` when empty.
- Gemini structured output is constrained with the installed SDK response schema and validated again before persistence.
- Agent log writes are best effort so a logging failure cannot abort job processing.
- Repeated source URLs within the same Adzuna response are deduplicated as well as previously saved jobs.
- Profile database failures now return a backend error instead of being misreported as profile incompleteness.

## Current state

- Features 01 through 10 are complete; Feature 11 Filter + Sort + Pagination is next.
- Feature 10 passes ESLint, strict TypeScript, `git diff --check`, production build, helper behavior checks, and unauthenticated/invalid-request API checks.
- A live Adzuna request succeeds with the configured credentials and returns an `it-jobs` listing in the expected shape.
- Live Gemini scoring is blocked because Google rejects the configured `GEMINI_KEY` as invalid. Replace it before authenticated end-to-end discovery can succeed.
- Connected browser automation was unavailable, so Feature 10 loading/success/error visual interaction states remain unverified.
- The jobs table, filters, and pagination still use Feature 09 mock data by design.
- The worktree intentionally contains uncommitted Features 05 through 10. Do not revert unrelated existing changes.

## Next session starts with

Replace or verify `GEMINI_KEY`, then run one authenticated search with a complete saved profile to confirm Gemini scoring, InsForge job/run/log persistence, duplicate handling, and PostHog events. After that, run `/architect` for Feature 11 and replace the mock jobs list with user-scoped InsForge filtering, sorting, text search, and 20-row pagination.

## Open questions

- Obtain a valid Gemini API key and complete authenticated end-to-end Feature 10 verification.
- Decide whether Feature 11 should refresh the server-rendered job list immediately after a successful client search or navigate/reload to a canonical query-string state.
- Authenticated resume extraction/generation and token-level two-user RLS isolation remain unverified.
- `npm install` previously reported two moderate dependency vulnerabilities; no audit fix was applied.
