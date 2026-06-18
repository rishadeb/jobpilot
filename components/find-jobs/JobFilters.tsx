"use client";

import { SearchIcon } from "@/components/find-jobs/SearchIcon";

type JobFiltersProps = {
  query: string;
  matchFilter: "all" | "high" | "low";
  sort: "score" | "newest" | "oldest";
  onQueryChange: (query: string) => void;
  onMatchFilterChange: (filter: "all" | "high" | "low") => void;
  onSortChange: (sort: "score" | "newest" | "oldest") => void;
};

function SelectChevron(): React.ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="pointer-events-none absolute right-4 size-4 text-text-secondary"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="m8 10 4 4 4-4" />
    </svg>
  );
}

export function JobFilters({
  query,
  matchFilter,
  sort,
  onQueryChange,
  onMatchFilterChange,
  onSortChange,
}: JobFiltersProps): React.ReactElement {
  return (
    <section
      aria-label="Job list filters"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm lg:flex-row lg:items-center"
    >
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-1 text-text-muted">
        <span className="sr-only">Filter by company or role</span>
        <SearchIcon className="size-5 shrink-0" />
        <input
          type="search"
          placeholder="Filter by company or role..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted sm:text-base"
        />
      </label>

      <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:flex lg:border-l lg:border-t-0 lg:py-0 lg:pl-4">
        <label className="relative flex items-center">
          <span className="sr-only">Filter by match quality</span>
          <select
            value={matchFilter}
            onChange={(e) =>
              onMatchFilterChange(
                e.target.value as "all" | "high" | "low",
              )
            }
            className="min-h-11 w-full appearance-none rounded-md border border-border bg-surface px-4 pr-10 text-sm font-medium text-text-primary shadow-sm outline-none transition-colors hover:border-accent focus:border-accent focus:ring-1 focus:ring-accent sm:min-w-40"
          >
            <option value="all">All Matches</option>
            <option value="high">High Match</option>
            <option value="low">Low Match</option>
          </select>
          <SelectChevron />
        </label>

        <label className="relative flex items-center">
          <span className="sr-only">Sort jobs</span>
          <select
            value={sort}
            onChange={(e) =>
              onSortChange(e.target.value as "score" | "newest" | "oldest")
            }
            className="min-h-11 w-full appearance-none rounded-md border border-border bg-surface px-4 pr-10 text-sm font-medium text-text-dark shadow-sm outline-none transition-colors hover:border-accent focus:border-accent focus:ring-1 focus:ring-accent sm:min-w-40"
          >
            <option value="score">Match Score</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
          <SelectChevron />
        </label>
      </div>
    </section>
  );
}
