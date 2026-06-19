# UI Registry

Living document. Updated after every component is built. Read this before building any new component — match existing patterns exactly before inventing new ones.

Analytics-only components such as `components/analytics/PostHogIdentity.tsx` render no UI and therefore add no visual pattern to this registry.
Feature 04 is backend infrastructure only and adds no visual pattern.

---

## How to Use

Before building any component:

1. Check if a similar component already exists here
2. If yes — match its exact classes
3. If no — build it following ui-rules.md and ui-tokens.md, then add it here

After building any component — update this file with the component name, file path, and exact classes used.

---

## Components

### Navbar

File: `components/layout/Navbar.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | `border-b border-border` |
| Border radius    | none |
| Text — primary   | `text-text-dark text-sm font-medium` |
| Spacing          | `h-20 px-5 sm:px-8 lg:px-12` |
| Hover state      | `hover:text-accent`, logo `hover:opacity-80` |
| Shadow           | none |
| Accent usage     | `hover:text-accent` |

**Pattern notes:** Full-width surface with a centered `max-w-[1440px]` inner row. Desktop navigation is hidden below `md`; the primary CTA remains visible.

### Primary CTA Button

File: `components/homepage/CtaButtons.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-button-dark` |
| Border           | none |
| Border radius    | `rounded-md` |
| Text — primary   | `text-accent-foreground text-base font-medium` |
| Spacing          | `min-h-12 px-7 py-3` |
| Hover state      | `hover:-translate-y-0.5 hover:bg-overlay` |
| Shadow           | none |
| Accent usage     | Dark high-contrast action surface |

**Pattern notes:** Use for prominent marketing actions. Pair with the secondary CTA below when two choices are needed.

### Secondary CTA Button

File: `components/homepage/CtaButtons.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface/70` |
| Border           | `border border-border-muted` |
| Border radius    | `rounded-md` |
| Text — primary   | `text-hero-text text-base font-medium` |
| Spacing          | `min-h-12 px-7 py-3` |
| Hover state      | `hover:border-accent hover:bg-surface` |
| Shadow           | none |
| Accent usage     | `hover:border-accent` |

**Pattern notes:** Secondary actions remain quiet and transparent enough to sit over the soft gradient.

### Marketing Hero

File: `components/homepage/Hero.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `soft-gradient` |
| Border           | `border-b border-border` |
| Border radius    | none |
| Text — primary   | `text-hero-text text-5xl sm:text-6xl lg:text-7xl font-semibold` |
| Text — secondary | `text-text-slate-medium text-lg sm:text-xl` |
| Spacing          | `min-h-[470px] sm:min-h-[520px] px-6 py-20` |
| Hover state      | none |
| Shadow           | none |
| Accent usage     | CTA buttons only |

**Pattern notes:** Centered, text-led marketing section with a narrow copy measure and restrained entrance motion. Reuse `soft-gradient` for major conversion sections only.

### Product Showcase

File: `components/homepage/DashboardShowcase.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-feature-canvas` |
| Border           | none |
| Border radius    | Supplied image artwork |
| Text — primary   | none |
| Spacing          | `px-5 sm:px-10 lg:px-20 pb-20 sm:pb-24 pt-14 sm:pt-16` |
| Hover state      | none |
| Shadow           | Token-based image drop shadow |
| Accent usage     | Supplied dashboard artwork |

**Pattern notes:** Product UI is shown through supplied image assets at full available width rather than recreated as decorative markup.

### Alternating Feature Section

Files: `components/homepage/JobSearchFeatures.tsx`, `components/homepage/ApplicationFeatures.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface`, media pane `bg-feature-canvas` |
| Border           | `border-border` dividers |
| Border radius    | none |
| Text — primary   | `text-button-dark text-4xl sm:text-5xl font-semibold` |
| Text — secondary | `text-text-slate-medium text-base sm:text-lg leading-7` |
| Spacing          | Feature rows `px-8 sm:px-14 lg:px-20 py-9` |
| Hover state      | Media `hover:-translate-y-1` |
| Shadow           | Supplied image artwork |
| Accent usage     | Active row uses `before:bg-accent` or `before:bg-success` |

**Pattern notes:** Two equal desktop columns stack on mobile. Headline and feature list occupy one side; a single supplied product visual occupies the other.

### Testimonial

File: `components/homepage/Testimonial.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` inherited |
| Border           | none |
| Border radius    | Portrait `rounded-lg` |
| Text — primary   | `text-testimonial-text text-3xl sm:text-4xl font-medium` |
| Text — secondary | `text-text-secondary text-sm` |
| Spacing          | `min-h-[500px] px-6 sm:px-12 py-20` |
| Hover state      | none |
| Shadow           | none |
| Accent usage     | Eyebrow `text-accent` |

**Pattern notes:** One centered quote, one compact author lockup, and no card container.

### Footer

File: `components/layout/Footer.tsx`
Last updated: 2026-06-08

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | `border-x border-border` |
| Border radius    | none |
| Text — primary   | `text-text-dark text-sm font-medium` |
| Spacing          | `min-h-40 px-6 sm:px-12 py-12` |
| Hover state      | `hover:text-accent` |
| Shadow           | none |
| Accent usage     | `hover:text-accent` |

**Pattern notes:** Uses the same centered `max-w-[1440px]` frame as the homepage and stacks logo/navigation on narrow screens.

### Auth Card

Files: `app/(auth)/login/page.tsx`, `components/auth/OAuthButtons.tsx`
Last updated: 2026-06-10

| Property         | Class |
| ---------------- | ----- |
| Background       | Page `soft-gradient`, card `bg-surface` |
| Border           | `border border-border` |
| Border radius    | Card `rounded-xl`, buttons and alerts `rounded-md` |
| Text — primary   | Heading `text-text-primary text-2xl font-semibold`, actions `text-sm font-medium` |
| Text — secondary | Body `text-text-secondary text-sm`, caption `text-text-muted text-xs` |
| Spacing          | Card `p-6 sm:p-8`, actions `space-y-3`, alerts `px-3 py-2` |
| Hover state      | Light action `hover:border-accent hover:bg-surface-secondary`, dark action `hover:bg-overlay` |
| Shadow           | `shadow-sm` |
| Accent usage     | Light action border `hover:border-accent`; errors `bg-accent-muted text-error` |

**Pattern notes:** Authentication uses one centered, narrow surface over the existing soft marketing gradient. Provider actions are full-width and preserve a clear primary/secondary contrast. Auth failures use a compact, centered alert inside the card with the muted accent background and error text; use the same treatment for both callback and action errors.

### Sign Out Button

File: `components/auth/SignOutButton.tsx`
Last updated: 2026-06-09

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | `border border-border` |
| Border radius    | `rounded-md` |
| Text — primary   | `text-text-primary text-sm font-medium` |
| Spacing          | `px-4 py-2` |
| Hover state      | `hover:border-accent hover:bg-surface-secondary` |
| Disabled state   | `disabled:cursor-not-allowed disabled:opacity-60` |
| Error text       | `text-error text-sm` |

**Pattern notes:** Sign-out is a quiet secondary action. It resets the PostHog browser identity only after the server confirms auth cookies were cleared.

### Authenticated App Navbar

File: `components/layout/AppNavbar.tsx`
Last updated: 2026-06-09

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | `border-b border-border` |
| Border radius    | none |
| Text — primary   | Active `text-accent text-xs sm:text-sm font-medium` |
| Text — secondary | Inactive `text-text-secondary text-xs sm:text-sm font-medium` |
| Spacing          | `h-16 px-5 sm:px-8 lg:px-12` |
| Hover state      | `hover:text-accent` |
| Shadow           | none |
| Accent usage     | Active item underline `after:bg-accent` |

**Pattern notes:** The root layout shows this compact 64px navbar on every protected product route. Labels collapse below `sm`, while the current route remains visible through accent color and a bottom rule.

### Profile Attention Banner

File: `components/profile/ProfileCompletionBanner.tsx`
Last updated: 2026-06-09

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | `border border-error-border` |
| Border radius    | `rounded-xl` |
| Text — primary   | `text-text-primary text-lg font-semibold` |
| Text — secondary | `text-text-secondary text-sm leading-6` |
| Spacing          | `p-6 sm:p-8`, content `gap-6` |
| Hover state      | none |
| Shadow           | `shadow-sm` |
| Accent usage     | Error ring and missing-field tags use error tokens |

**Pattern notes:** Profile completion uses a token-colored SVG ring and real calculated percentage. Incomplete state uses error tokens; complete state uses success tokens. The ring stacks below the message on narrow screens.

### Resume Upload Panel

File: `components/profile/ResumePanel.tsx`
Last updated: 2026-06-10

| Property         | Class |
| ---------------- | ----- |
| Background       | Card `bg-surface`, drop zone `bg-surface-secondary` |
| Border           | Card `border border-border`, drop zone `border-dashed border-border-muted` |
| Border radius    | Card and drop zone `rounded-xl`, controls `rounded-md` |
| Text — primary   | `text-text-primary`, heading `text-lg font-semibold` |
| Text — secondary | `text-text-secondary text-sm` |
| Spacing          | Card `p-6 sm:p-8`, drop zone `px-6 py-10` |
| Hover state      | Secondary `hover:border-accent`, primary `hover:bg-accent-dark` |
| Shadow           | Card and upload icon `shadow-sm` |
| Accent usage     | Upload icon `text-accent`, generate action `bg-accent` |

**Pattern notes:** File upload areas use a spacious dashed drop zone with one centered icon and a quiet secondary picker. Selecting or dropping a file uploads immediately and shows pending/success/error feedback. Saved private files expose a quiet accent preview link and bordered download action. Extract from Resume uses a secondary bordered button (same style as Download) with a sparkles icon and appears only when a resume is uploaded. Extraction and generation feedback use the same token-colored alert pattern. Generation uses the standard accent button, switches its label to `Generating...`, and applies the shared disabled opacity/cursor state while active.

### Profile Form

Files: `components/profile/ProfileForm.tsx`, `components/profile/ProfileField.tsx`, `components/profile/ProfileSelect.tsx`
Last updated: 2026-06-09

| Property         | Class |
| ---------------- | ----- |
| Background       | Card and controls `bg-surface`, role panel `bg-surface-secondary` |
| Border           | Card and controls `border border-border` |
| Border radius    | Card and role panel `rounded-xl`, controls `rounded-md` |
| Text — primary   | Headings `text-text-primary font-semibold`, fields `text-text-primary text-sm` |
| Text — secondary | Labels `text-text-secondary text-xs font-semibold uppercase tracking-wide` |
| Spacing          | Card `p-6 sm:p-8`, sections `py-8`, field grid `gap-5` |
| Hover state      | Actions use `hover:bg-accent-dark` or `hover:text-accent-dark` |
| Shadow           | Card `shadow-sm` |
| Accent usage     | Focus `focus:border-accent focus:ring-accent`, save action `bg-accent` |

**Pattern notes:** Profile forms use two columns from `md` upward and a single column below. Sections are separated by token borders; inputs share a 44px height, uppercase labels, and a one-pixel accent focus ring. Tags use compact tertiary pills, work roles use nested secondary surfaces, and save feedback uses token-colored compact alerts. Regional examples may change without altering these visual patterns.

### Job Search Controls

File: `components/find-jobs/SearchControls.tsx`
Last updated: 2026-06-10

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface`, success `bg-success-lightest`, error `bg-accent-muted` |
| Border           | Card and controls `border border-border`, success `border-success-light`, error `border-error-border` |
| Border radius    | Card `rounded-xl`, controls and alert `rounded-md` |
| Text — primary   | Inputs `text-text-primary text-base`, labels `text-text-dark text-xs font-semibold uppercase` |
| Text — secondary | Placeholders `text-text-muted` |
| Spacing          | Card `p-6 sm:p-8`, control grid `gap-5`, controls `min-h-14 px-4` |
| Hover state      | Primary action `hover:bg-accent-dark`; active search uses disabled opacity and cursor |
| Shadow           | Card, inputs, and action `shadow-sm` |
| Accent usage     | Primary search action `bg-accent`, focus `border-accent ring-accent` |

**Pattern notes:** Operational search cards use large 56px controls and stack below `lg`. Feature 10 makes the form interactive: Enter and the primary action submit, all controls disable during a search, and the action changes to `Finding Jobs...`. Success and error feedback appear only after submission and use the shared semantic alert tokens.

### Jobs Filter Bar

File: `components/find-jobs/JobFilters.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | Container and selects `border-border` |
| Border radius    | Container `rounded-xl`, selects `rounded-md` |
| Text — primary   | Selects `text-text-primary text-sm font-medium` |
| Text — secondary | Search and placeholder `text-text-muted` |
| Spacing          | Container `p-4 gap-4`, selects `min-h-11 px-4` |
| Hover state      | Selects `hover:border-accent` |
| Shadow           | Container and selects `shadow-sm` |
| Accent usage     | Focus `border-accent ring-accent` |

**Pattern notes:** Filter bars remain one quiet horizontal surface on desktop and split into stacked search plus a two-control grid on smaller screens. Feature 11 makes the controls URL-driven: text search debounces into the `q` query param, selects reset pagination to page 1, and pending navigation uses only `opacity-75` on the existing surface without changing colors or layout.

### Jobs Table

Files: `components/find-jobs/JobsTable.tsx`, `components/find-jobs/JobsPagination.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | Table `bg-surface`, header/icon `bg-surface-secondary` |
| Border           | Container and row separators `border-border` |
| Border radius    | Container `rounded-xl`, icons and pagination `rounded-md` |
| Text — primary   | Company `text-text-primary text-base font-semibold`, role/data `text-text-dark text-base` |
| Text — secondary | Headers `text-text-secondary text-xs uppercase`, dates/copy `text-text-secondary text-sm` |
| Spacing          | Cells `px-7 py-5`, pagination `px-5 sm:px-7 py-5` |
| Hover state      | Rows `hover:bg-surface-secondary`, links/buttons `hover:text-accent` or `hover:border-accent` |
| Shadow           | Container and pagination controls `shadow-sm` |
| Accent usage     | Active page `bg-accent-muted text-accent`; score fills use semantic success/info/warning tokens |

**Pattern notes:** Desktop job results use a dense five-column table with 6px score bars. The table keeps a 1040px minimum width and scrolls inside its card on narrow screens, preventing page-level overflow while preserving column readability. Feature 11 pagination uses `Link` elements for active query-string navigation while disabled previous/next controls render as quiet bordered spans. Empty states render as one full-width table row with `text-text-muted text-sm font-medium`, preserving the table frame instead of replacing it with a separate card.

### Job Details Page

Files: `app/find-jobs/[id]/page.tsx`, `components/job-details/JobInfo.tsx`, `components/job-details/MatchScore.tsx`, `components/job-details/JobDescription.tsx`, `components/job-details/CompanyResearch.tsx`, `components/job-details/ResearchCompanyButton.tsx`, `components/job-details/JobActions.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | Page `bg-background`, cards `bg-surface`, icon cells `bg-surface-secondary` / semantic light tokens |
| Border           | Cards and secondary actions `border border-border`, research body divider `border-t border-border` |
| Border radius    | Cards `rounded-xl`, buttons `rounded-md`, badges `rounded-full` |
| Text — primary   | Titles `text-text-primary font-semibold`, body `text-text-primary text-base font-medium` |
| Text — secondary | Labels `text-text-secondary text-xs font-semibold uppercase tracking-wide`, empty copy `text-text-muted` |
| Spacing          | Page `max-w-[820px] gap-6`, cards `p-6 sm:p-7`, metric row `gap-4`, description sections `space-y-6` |
| Hover state      | Links/buttons `hover:text-accent`, `hover:border-accent`, `hover:bg-surface-secondary`, primary actions `hover:bg-accent-dark` |
| Shadow           | Cards and action buttons `shadow-sm` |
| Accent usage     | Primary actions `bg-accent`, match and missing skill badges use semantic/accent token fills |

**Pattern notes:** Job details uses one narrow centered working column rather than the wide table frame. Header, metric cards, reasoning, skills, description, research, and apply action are separate top-level cards/sections with no nested card surfaces. Job description text is never line-clamped; when Adzuna only provides a truncated provider preview, the preview keeps its saved ellipsis and a bordered continuation callout links to the original full job post. Research defaults to a bordered empty state with the action in the card header; if a dossier exists, it renders all documented fields as plain section dividers, tags, and bullet lists inside the same card. The research action is a compact client button using the existing accent primary button classes, disabled opacity/cursor state, and token-colored inline status/error copy.

### Dashboard Stat Cards

File: `components/dashboard/StatsBar.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | `border border-border` |
| Border radius    | `rounded-xl`, trend badge `rounded-sm` |
| Text — primary   | Value `text-text-primary text-3xl font-semibold`, label `text-text-secondary text-sm font-semibold` |
| Text — secondary | Subtitle `text-text-muted text-sm` |
| Spacing          | Card `p-6`, content `mt-2`, trend row `mt-3 gap-3` |
| Hover state      | none |
| Shadow           | `shadow-sm` |
| Accent usage     | Trend badge supports `bg-success-lightest text-success-darker` when a future stat includes a trend |

**Pattern notes:** Dashboard KPIs use fixed white operational cards with the number as the dominant element and short muted subtitles for metric scope. Feature 15 keeps the visual pattern unchanged while `StatsBar` receives real server-derived values from `/dashboard`: total jobs, average match score, researched companies, and jobs found in the last 7 days. The stat bar uses four cards on wide screens, two at tablet width, and one on mobile.

### Dashboard Activity Timeline

File: `components/dashboard/RecentActivity.tsx`
Last updated: 2026-06-18

| Property         | Class |
| ---------------- | ----- |
| Background       | `bg-surface` |
| Border           | Card `border border-border`, header `border-b border-border`, connector `bg-border` |
| Border radius    | Card `rounded-xl`, dots `rounded-full` |
| Text — primary   | Title `text-text-primary text-lg font-semibold`, item `text-text-primary text-base font-semibold` |
| Text — secondary | Timestamp and empty state `text-text-muted text-sm` |
| Spacing          | Header `px-6 py-6`, list `px-6 py-7`, rows `gap-5 pb-7` |
| Hover state      | none |
| Shadow           | `shadow-sm` |
| Accent usage     | Activity dots use `bg-info` for job searches and `bg-success` for company research with `border-accent-muted` rings |

**Pattern notes:** Dashboard activity is a timeline inside one card, not a table. Each row keeps the event text and timestamp close together, while the colored dot provides the only type differentiation. Feature 16 keeps the timeline visual pattern unchanged while `RecentActivity` receives real server-derived entries from `/dashboard`. Empty state uses one muted line inside the same card body.

### Dashboard Analytics Charts

File: `components/dashboard/AnalyticsCharts.tsx`
Last updated: 2026-06-19

| Property         | Class |
| ---------------- | ----- |
| Background       | Chart cards `bg-surface`, empty state `bg-surface-secondary` |
| Border           | Cards and empty states `border border-border` |
| Border radius    | Cards `rounded-xl`, empty state `rounded-md`, bars `radius={[5, 5, 0, 0]}` |
| Text — primary   | Titles `text-text-primary text-lg font-semibold` |
| Text — secondary | Empty state `text-text-muted text-sm font-medium`, Recharts axis ticks use `--color-text-muted` |
| Spacing          | Cards `p-6 sm:p-7`, chart frame `mt-8 h-80 w-full`, layout `gap-6` |
| Hover state      | none |
| Shadow           | `shadow-sm` |
| Accent usage     | Company bars `--color-info`, jobs line/fill `--color-accent`, match bars `--color-success` |

**Pattern notes:** Feature 17 replaces the mock SVG chart bodies with Recharts while preserving the same dashboard card shell and six-column layout. Recent activity and company research split the first row evenly, while jobs over time spans two thirds and match distribution spans one third. Chart data is pre-aggregated server-side from InsForge DB rows and passed into this Client Component as serializable series. Empty datasets stay inside the same chart card and use the quiet secondary surface rather than replacing the section.
