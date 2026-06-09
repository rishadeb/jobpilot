<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into JobPilot, a Next.js 16 App Router application. The integration covers client-side initialization via `instrumentation-client.ts` (the recommended approach for Next.js 15.3+), a server-side PostHog Node client, a reverse proxy through Next.js rewrites to improve reliability, and event capture across all key user flows.

**What was changed:**

- `instrumentation-client.ts`: Initializes `posthog-js` on the client with exception capture and debug mode in development. Routes events through the `/ingest` reverse proxy.
- `lib/posthog-server.ts`: Factory function for a per-request `posthog-node` client configured for immediate flushing (required for short-lived serverless functions).
- `next.config.ts`: Added `/ingest/*`, `/ingest/static/*`, and `/ingest/array/*` rewrite rules that proxy to the EU PostHog host, plus `skipTrailingSlashRedirect: true`.
- `.env.local`: `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` set to EU endpoint.
- `components/homepage/CtaButtons.tsx`: Converted to a client component; captures `get_started_clicked` and `find_jobs_cta_clicked` on link clicks.
- `components/auth/OAuthButtons.tsx`: Captures `sign_in_started` (with provider) when a user clicks an OAuth button, `sign_in_error` (with reason) on failure, and `posthog.captureException` on unexpected errors.
- `app/(auth)/callback/route.ts`: Server-side capture of `sign_in_completed` (with email and providers) on successful OAuth exchange and `sign_in_failed` (with reason) on error paths. Calls `posthog.identify()` with the user's ID and email after a successful sign-in.
- `app/api/auth/sign-out/route.ts`: Server-side capture of `sign_out_completed` with the signed-out user's ID and email.
- `components/layout/NavCtaLink.tsx` (new): Small client component that wraps the navbar "Start for free" link and captures `nav_cta_clicked` on click.
- `components/layout/Navbar.tsx`: Replaced the static "Start for free" link with `NavCtaLink` to enable click tracking.

| Event | Description | File |
|---|---|---|
| `sign_in_started` | User clicked a sign-in button to begin OAuth flow | `components/auth/OAuthButtons.tsx` |
| `sign_in_error` | Client-side sign-in attempt failed before redirect | `components/auth/OAuthButtons.tsx` |
| `sign_in_completed` | Server: OAuth exchange succeeded and user session was created | `app/(auth)/callback/route.ts` |
| `sign_in_failed` | Server: OAuth callback failed (missing code, bad verifier, or exchange error) | `app/(auth)/callback/route.ts` |
| `sign_out_completed` | Server: User signed out and auth cookies were cleared | `app/api/auth/sign-out/route.ts` |
| `get_started_clicked` | User clicked the primary "Get Started" CTA on the homepage | `components/homepage/CtaButtons.tsx` |
| `find_jobs_cta_clicked` | User clicked the "Find Your First Match" CTA on the homepage | `components/homepage/CtaButtons.tsx` |
| `nav_cta_clicked` | User clicked the "Start for free" button in the top navigation bar | `components/layout/NavCtaLink.tsx` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- [Analytics basics (wizard) — Dashboard](https://eu.posthog.com/project/198126/dashboard/736322)
- [Sign-in conversion funnel](https://eu.posthog.com/project/198126/insights/wNeDVcG5) — From "Get Started" click through to completed sign-in
- [Sign-in failures over time](https://eu.posthog.com/project/198126/insights/2jxmQO2I) — Client errors and server failures in the sign-in flow
- [CTA clicks by placement](https://eu.posthog.com/project/198126/insights/IRceyPw0) — Hero CTA vs Find Jobs vs navbar "Start for free"
- [Daily unique sign-ins](https://eu.posthog.com/project/198126/insights/QHnDWSjm) — How many distinct users complete sign-in each day
- [Sign-out completions](https://eu.posthog.com/project/198126/insights/VvI04G2q) — Users actively signing out (churn signal)

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
