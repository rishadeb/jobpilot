# Progress Tracker

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, what is in progress, and what is next.

---

## Current Status

**Phase:** Phase 2 — Profile Page
**Last completed:** 04 Database Schema
**Next:** 05 Profile Page — Full UI

---

## Progress

### Phase 1 — Foundation

- [x] 01 Homepage
- [x] 02 Auth
- [x] 03 PostHog Initialization
- [x] 04 Database Schema

### Phase 2 — Profile Page

- [ ] 05 Profile Page — Full UI
- [ ] 06 Profile Save Logic
- [ ] 07 AI Profile Extraction from Resume
- [ ] 08 Resume PDF Generation from Profile

### Phase 3 — Find Jobs Page

- [ ] 09 Find Jobs Page — Full UI
- [ ] 10 Adzuna Job Discovery
- [ ] 11 Filter + Sort + Pagination

### Phase 4 — Job Details Page

- [ ] 12 Job Details Page — Full UI
- [ ] 13 Company Research Agent

### Phase 5 — Dashboard

- [ ] 14 Dashboard Page — Full UI
- [ ] 15 Stats Bar — Real Data
- [ ] 16 Recent Activity — Real Data
- [ ] 17 Analytics Charts — PostHog Data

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
