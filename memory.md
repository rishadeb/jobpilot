# Memory — Feature 13 Company Research Agent

Last updated: 2026-06-18 23:02 SAST

## What was built

Feature 13 is implemented.

Created the company research backend:

- `lib/browserbase.ts`
- `lib/stagehand.ts`
- `agent/research.ts`
- `app/api/agent/research/route.ts`

Added the client-side job details research trigger:

- `components/job-details/ResearchCompanyButton.tsx`
- Updated `components/job-details/CompanyResearch.tsx`
- Updated `app/find-jobs/[id]/page.tsx`

Added shared research API/dossier types to `types/jobs.ts`.

Declared Feature 13 dependencies in `package.json` and `package-lock.json`:

- `@browserbasehq/sdk`
- `@browserbasehq/stagehand`
- `zod`

Updated `context/progress-tracker.md` to mark Feature 13 complete and `context/ui-registry.md` with the research button pattern.

## Decisions made

- Company research is Gemini-only. No direct `openai` dependency was added.
- Final dossier synthesis uses `gemini-2.5-flash-lite` through the existing `@google/generative-ai` package.
- Stagehand is configured with `google/gemini-2.5-flash-lite`, `GEMINI_KEY`, and `disableAPI: true` so extraction uses the configured Gemini path rather than a hosted Stagehand/OpenAI path.
- Browserbase + Stagehand research is best effort. Browser failures, empty homepage content, and skipped sub-pages are logged but do not stop fallback synthesis.
- Company research does not create an `agent_run`; `agent_logs` rows use `run_id: null` and `job_id` for this workflow.
- A saved fallback dossier still fires `company_researched`.

## Problems solved

- Confirmed installed Stagehand 3.5 supports Gemini/provider-model configuration via its `model` option and AI SDK provider support.
- Avoided adding a direct OpenAI dependency despite Stagehand having transitive OpenAI internals.
- Fixed a TypeScript narrowing issue in sub-page URL selection by using an explicit loop instead of a predicate over nullable URLs.
- The in-app browser plugin still reports `Browser is not available: iab`, so visual browser verification remains unavailable through that surface.
- The production build still needs approved network access for `next/font/google` to fetch Inter; rerunning with approved network access passes.

## Current state

Checks passed:

- `npx tsc --noEmit`
- `npm run lint`
- `git diff --check`
- `npm run build` with approved network access
- API smoke checks on local dev server:
  - invalid research body returns `400`
  - unauthenticated valid research request returns `401`
  - unauthenticated `/find-jobs/[id]` route returns `307` to `/login`
- `npm ls openai --depth=0` shows no direct app dependency.

Current modified/untracked work includes Feature 12 and Feature 13 files:

- `app/find-jobs/[id]/page.tsx`
- `components/job-details/`
- `agent/research.ts`
- `app/api/agent/research/`
- `lib/browserbase.ts`
- `lib/stagehand.ts`
- `types/jobs.ts`
- `package.json`
- `package-lock.json`
- `context/progress-tracker.md`
- `context/ui-registry.md`
- `memory.md`

## Next session starts with

Start Feature 14: Dashboard Page — Full UI. Read the required context files first, then build the dashboard UI with mock data using the existing authenticated app layout and design registry patterns.

## Open questions

- Authenticated company research end-to-end verification still needs a signed-in browser session with a saved complete profile and saved job.
- In-app Browser visual verification still depends on the `iab` browser surface becoming available.
