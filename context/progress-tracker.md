# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 5 — Dashboard
**Last completed:** 17 Analytics Charts — InsForge Data
**Next:** All planned features complete

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [x] 05 Profile Page — Full UI
- [x] 06 Profile Save Logic
- [x] 07 AI Profile Extraction from Resume
- [x] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [x] 09 Find Jobs Page — Full UI
- [x] 10 Adzuna Job Discovery
- [x] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [x] 12 Job Details Page — Full UI
- [x] 13 Company Research Agent

### Phase 5 — Dashboard

- [x] 14 Dashboard Page — Full UI
- [x] 15 Stats Bar — Real Data
- [x] 16 Recent Activity — Real Data
- [x] 17 Analytics Charts — InsForge Data

---

## Decisions Made During Build

- Homepage uses the supplied `public/` product imagery as the source of truth rather than recreating screenshots in markup.
- Marketing sections use the reference design's centered 1440px frame, soft token-based gradient, striped separators, and alternating two-column feature layout.
- Links to routes planned for later phases use `prefetch={false}` until those pages exist, preventing expected Next.js prefetch 404s.
- Homepage remains a Server Component composition; motion is implemented with CSS and respects `prefers-reduced-motion`.
- Auth uses server-managed InsForge PKCE OAuth for Google and GitHub, server-owned session cookies, and Next.js 16 `proxy.ts` protection.
- PostHog initializes before hydration through `instrumentation-client.ts`, disables automatic event sources, and exposes typed browser/server helpers for the four approved product events.
- Authenticated browser sessions are identified by InsForge user ID; returning to an unauthenticated route after logout resets the stored PostHog identity.
- Database ownership is enforced with `auth.uid()` RLS policies and composite owner foreign keys, while trusted `project_admin` operations retain RLS bypass.
- Resume storage uses a private `resumes` bucket and stores both the returned object URL and object key on the profile.
- Profile UI uses a dedicated compact authenticated navbar and a 960px working column that collapses to a single-column form on mobile.
- Feature 05 controls use mock data only; persistence, resume upload, generation, tag editing, and dynamic role management begin in Features 06-08.
- Profile completion is derived from 13 required checks at runtime; only `profiles.is_complete` is persisted because the schema has no percentage or missing-field columns.
- Resume replacement follows the installed InsForge SDK behavior: upload under a fresh key, persist the returned key and URL, then remove the previous object.
- Resume generation uses Gemini 3.5 Flash only for a constrained professional summary and role bullets; identity, contact, dates, employers, titles, education, and skills remain deterministic profile data.
- Generated resumes target one readable A4 page. The route retries once with a compact layout, then asks the user to shorten profile content rather than silently dropping a role or allowing page two.
- Feature 09 follows `context/designs/find-jobs.png` as the visual source of truth: five visible table columns, six mock jobs, and static controls ready for Features 10-11.
- Feature 10 uses the existing Google SDK with `gemini-2.5-flash-lite` for structured job matching; company research remains on the separately documented GPT-4o path.
- Adzuna country routing supports `us`, `gb`, `ca`, and `au`; explicit location signals select a market and ambiguous values such as `Remote` default to `us`.
- Search runs are best effort: up to two new listings are scored concurrently, duplicate source URLs are skipped, individual failures are logged, and counts reflect rows actually saved.
- Job discovery requires a complete saved profile. Unsaved profile edits never affect matching.
- Feature 11 uses URL query params as the canonical Find Jobs list state: `q`, `match`, `sort`, and `page`.
- Find Jobs list queries are server-rendered, user-scoped InsForge reads with exact count and `.range()` pagination. Client components never fetch job rows directly.
- High/low match filtering uses `MATCH_THRESHOLD` from `lib/utils.ts`; the old mock-only 80% cutoff was removed.
- Filter changes reset pagination to page 1, while pagination renders query-preserving links.
- Feature 13 uses Gemini only for research synthesis and Stagehand extraction. GPT-4o/OpenAI is intentionally not a direct dependency for company research.
- Company research is best effort: Browserbase + Stagehand gathers employer-site context when possible, then Gemini 2.5 Flash-Lite always synthesizes from the saved job, saved profile, and any browser research that was collected.
- Company research does not create an `agent_run`; research failures and skipped pages are logged to `agent_logs` with `run_id` null and `job_id` populated.
- Feature 14 follows `context/designs/dashboard.png` as the visual source of truth and uses mock data only. The fourth stat card is "Jobs This Week" to match the reference and Feature 15 real-data plan.
- Dashboard charts in Feature 14 are dependency-free SVG mock visuals; Recharts and real DB wiring are deferred to Feature 17.
- Feature 15 keeps dashboard stats server-rendered on `/dashboard`. The page authenticates with InsForge, queries only the current user's `jobs`, and derives total jobs, average match score, researched companies, and jobs found in the last 7 days before passing display values into `StatsBar`.
- Feature 16 keeps recent activity server-rendered on `/dashboard`. Completed `agent_runs` become "Found X jobs for [role]" entries, researched jobs become "Researched [company]" entries, and company research timestamps use the existing success `agent_logs.created_at` when present with `jobs.found_at` as a fallback because `jobs` has no dedicated `researched_at` column.
- Feature 17 uses Recharts for dashboard analytics while keeping the existing dashboard card layout. The Recharts component is client-side only, and `/dashboard` passes in server-aggregated, serializable chart series.
- Feature 17 derives dashboard chart data from existing InsForge DB rows rather than querying PostHog at runtime. Jobs found over time uses `jobs.found_at`, match distribution uses `jobs.match_score`, and company research activity uses success `agent_logs.created_at` timestamps with `jobs.found_at` fallback.

---

## Notes

- Feature 01 verified with ESLint and a successful Next.js production build.
- Initial desktop browser capture matched the reference structure. A second production-server visual pass was skipped at the user's request.
- Feature 02 includes protected placeholder routes so session redirects can be verified before their full page phases are built.
- Feature 02 verified with ESLint, TypeScript, a production build, and browser checks for provider initialization, httpOnly PKCE storage, callback error redirect, stale/forged cookie clearing, homepage session routing, and unauthenticated protected-route redirects. Google and GitHub both reach their configured authorization pages; completing consent requires a test account.
- Feature 03 uses `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST`; the legacy wizard-generated `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` remains accepted temporarily for local compatibility.
- Feature 03 review fixes make server capture best-effort and add immediate browser identity reset through the dashboard sign-out control.
- Feature 04 created `profiles`, `agent_runs`, `jobs`, and `agent_logs` with constraints, ownership-aware foreign keys, query indexes, and four CRUD RLS policies per table.
- Feature 04 created the private `resumes` bucket. InsForge's storage service enforces private-bucket authentication; application uploads must use `{user_id}/...` object keys and persist the returned key.
- Feature 04 schema is reproducible from `database/migrations/001_feature_04_schema.sql`.
- Token-level two-user RLS verification still requires authenticated test accounts because the InsForge admin SQL endpoint blocks role/JWT impersonation. Policy metadata and ownership constraints were verified.
- Feature 05 matches `context/designs/profile.png` with the profile attention banner, resume controls, all profile form sections, responsive fields, and mock values. Desktop and 390px mobile browser passes showed no horizontal overflow.
- The authenticated app navbar is mounted from the root layout and appears consistently on Dashboard, Find Jobs, job details, and Profile routes with route-aware active styling.
- Profile mock data and field guidance use South African conventions, including `+27` phone formatting, local work authorization terms, rand salary examples, and South African locations.
- Feature 06 loads and upserts the authenticated user's profile, pre-fills all fields, supports interactive skills/industries and up to three roles, and fires `profile_completed` only on the first incomplete-to-complete transition.
- Feature 06 uploads authenticated PDF resumes up to 5MB through `/api/resume/upload`; profile save and resume upload report independently.
- Resume selection now uploads immediately rather than waiting for profile save. Private PDFs can be previewed inline or downloaded through the authenticated `/api/resume/preview` route.
- Feature 06 passed ESLint, strict TypeScript, `git diff --check`, production build, desktop/mobile interaction checks, and unauthenticated route/API rejection checks. Full authenticated persistence still requires a test account.
- Feature 07 adds "Extract from Resume" button to ResumePanel, visible only when a resume is uploaded. The button triggers a POST to `/api/resume/extract` which downloads the PDF from InsForge Storage, extracts text with `pdf-parse`, sends it to Gemini 3.5 Flash, and returns structured profile data.
- Extracted data merges into the existing profile state in ProfileEditor — non-empty extracted fields overwrite current values, empty fields are preserved. The form re-renders with a version key to apply the new defaults.
- The extraction prompt instructs Gemini to return JSON matching the ProfileValues shape with sensible defaults for fields that cannot be inferred from a resume (e.g. remotePreference, salaryExpectation).
- Feature 07 passes ESLint, strict TypeScript, and production build.
- Feature 08 adds authenticated `POST /api/resume/generate`, strict Gemini JSON validation, a branded two-column `@react-pdf/renderer` template, one-page verification with `pdf-parse`, and failure-safe InsForge replacement.
- Feature 08 generation requires the saved profile to pass all 13 completion checks. Unsaved form edits are intentionally excluded.
- Partially filled additional work-history entries must be completed or removed before generation; no role is silently dropped.
- Feature 08 passed ESLint, strict TypeScript, `git diff --check`, production build, unauthenticated API rejection, and direct one-page renderer smoke tests for standard and compact three-role resumes. Authenticated generation still requires a signed-in browser test account.
- Feature 08 PDF columns use explicit A4 width budgets and shrinkable nested flex rows, preventing long summaries, dates, and bullets from extending past the right page edge.
- Feature 09 adds the complete Find Jobs workspace with search controls, success feedback, filter/sort controls, match-score bars, a six-row mock jobs table, and pagination.
- Feature 09 remains server-rendered and presentational. Search, filtering, sorting, and pagination behavior begin in Features 10-11.
- Feature 09 passed ESLint, strict TypeScript, `git diff --check`, production build, and desktop/mobile visual checks. The mobile layout has no page-level horizontal overflow; only the intentionally wide table scrolls within its card.
- Feature 10 adds the authenticated `/api/agent/find` route, typed Adzuna client, Gemini matcher, resilient agent-run orchestration, duplicate prevention, PostHog events, and live search feedback in `SearchControls`.
- Feature 10 passed ESLint, strict TypeScript, `git diff --check`, the Next.js production build, and unauthenticated/invalid-request API checks.
- A live Adzuna request succeeded with the configured credentials and returned an `it-jobs` listing in the expected shape.
- Live Gemini scoring now works with the configured key.
- Browser automation was unavailable in this session, so Feature 10's loading/success/error visual states were not exercised in a connected browser. The production build and route-level runtime checks passed.
- Feature 11 replaces the mock client-side list behavior with real InsForge filtering, sorting, text search, and 20-row pagination on `/find-jobs`.
- Feature 11 passed ESLint, strict TypeScript, `git diff --check`, and a production build. The first build attempt was blocked by sandboxed Google Fonts access; rerunning `npm run build` with approved network access passed.
- Feature 11 unauthenticated route smoke check passed against the local dev server: `/find-jobs?match=high&sort=score&page=1` returns `307` to `/login`.
- The in-app browser plugin was unavailable (`iab` missing), so visual interaction verification of the authenticated filters remains unverified.
- Feature 12 replaces the placeholder `/find-jobs/[id]` route with a real user-scoped job details page matching `context/designs/job-details.png`: back link, job header, metric cards, AI reasoning, skill badges, description, company research empty/dossier state, and external job/apply actions.
- Feature 12 uses Next.js 16 promise-based dynamic `params`, redirects unauthenticated users to `/login`, and returns 404 for missing or non-owned jobs.
- Feature 12 passed `git diff --check`, strict TypeScript, ESLint, and production build. The first build was blocked by sandboxed Google Fonts access; rerunning with approved network access passed.
- Feature 12 unauthenticated route smoke check passed against the existing local dev server: `/find-jobs/test-job-id` returns `307` to `/login`.
- Feature 12 review fix: job descriptions are no longer presented as complete when they are provider previews. The detail page renders saved structured sections without clamping; when the provider text is an Adzuna preview ending in an ellipsis, the page preserves the ellipsis, labels it as a provider preview, and shows a continuation action to the original full job post.
- Feature 13 adds the authenticated `POST /api/agent/research` route, Browserbase and Stagehand helpers, Gemini dossier synthesis, user-scoped `jobs.company_research` persistence, `company_researched` PostHog capture, and client-side research button feedback on the job details page.
- Feature 13 declares `@browserbasehq/sdk`, `@browserbasehq/stagehand`, and direct `zod` dependencies. The installed Stagehand 3.5 API supports Gemini through provider/model configuration, so the implementation uses `google/gemini-2.5-flash-lite` with `disableAPI: true`.
- Feature 14 replaces the placeholder dashboard with the full mock dashboard UI: stat cards, recent activity timeline, company research activity chart, jobs found line chart, and match score distribution chart.
- Feature 14 passed strict TypeScript, ESLint, and production build. The first build was blocked by sandboxed Google Fonts access; rerunning with approved network access passed.
- Feature 14 visual verification was completed manually by the user against `context/designs/dashboard.png`.
- Feature 15 replaces mock stat values with real user-scoped InsForge data. Recent activity and analytics charts remain mocked until Features 16 and 17.
- Feature 15 passed strict TypeScript, ESLint, `git diff --check`, production build with approved network access, and an unauthenticated `/dashboard` route smoke check returning `307` to `/login`.
- Feature 16 replaces mock recent activity entries with real user-scoped InsForge data. Analytics charts remain mocked until Feature 17.
- Feature 16 passed strict TypeScript, ESLint, `git diff --check`, production build, and manual verification by the user.
- Feature 17 replaces mock analytics charts with real InsForge-backed series: jobs found over 30 days, match score distribution, and company research activity over 7 days.
- Feature 17 passed strict TypeScript, ESLint, `git diff --check`, production build, unauthenticated `/dashboard` route smoke check returning `307` to `/login`, and Playwright verification that `/login` renders the expected OAuth controls. Authenticated chart visual verification still requires a signed-in test session.
- Feature 17 was revised to remove the PostHog Query API runtime path. Recharts remains the charting layer, while `lib/dashboard-analytics.ts` derives all chart series from InsForge `jobs` and `agent_logs` rows already available to `/dashboard`.
