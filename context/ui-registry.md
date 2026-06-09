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
Last updated: 2026-06-09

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
