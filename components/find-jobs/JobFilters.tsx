"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

import { SearchIcon } from "@/components/find-jobs/SearchIcon";
import type { JobFiltersState } from "@/components/find-jobs/JobList";

type JobFiltersProps = {
  query: string;
  matchFilter: JobFiltersState["matchFilter"];
  sort: JobFiltersState["sort"];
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
}: JobFiltersProps): React.ReactElement {
  const [queryValue, setQueryValue] = useState(query);
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const router = useRouter();

  const replaceParams = useCallback(
    (next: Partial<JobFiltersState>): void => {
      const params = new URLSearchParams();
      const nextQuery = next.query ?? queryValue;
      const nextMatch = next.matchFilter ?? matchFilter;
      const nextSort = next.sort ?? sort;
      const nextPage = next.page ?? 1;

      if (nextQuery.trim()) {
        params.set("q", nextQuery.trim());
      }

      if (nextMatch !== "all") {
        params.set("match", nextMatch);
      }

      if (nextSort !== "score") {
        params.set("sort", nextSort);
      }

      if (nextPage > 1) {
        params.set("page", String(nextPage));
      }

      const queryString = params.toString();
      const href = queryString ? `${pathname}?${queryString}` : pathname;

      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    },
    [matchFilter, pathname, queryValue, router, sort],
  );

  useEffect(() => {
    if (queryValue === query) {
      return;
    }

    const timeout = window.setTimeout(() => {
      replaceParams({ query: queryValue, page: 1 });
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [query, queryValue, replaceParams]);

  return (
    <section
      aria-label="Job list filters"
      className={`flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm transition-opacity lg:flex-row lg:items-center ${
        isPending ? "opacity-75" : ""
      }`}
    >
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-1 text-text-muted">
        <span className="sr-only">Filter by company or role</span>
        <SearchIcon className="size-5 shrink-0" />
        <input
          type="search"
          placeholder="Filter by company or role..."
          value={queryValue}
          maxLength={120}
          onChange={(e) => setQueryValue(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted sm:text-base"
        />
      </label>

      <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:flex lg:border-l lg:border-t-0 lg:py-0 lg:pl-4">
        <label className="relative flex items-center">
          <span className="sr-only">Filter by match quality</span>
          <select
            value={matchFilter}
            onChange={(e) => {
              const value = e.target.value;
              const nextMatch =
                value === "high" || value === "low" ? value : "all";
              replaceParams({ matchFilter: nextMatch, page: 1 });
            }}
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
            onChange={(e) => {
              const value = e.target.value;
              const nextSort =
                value === "newest" || value === "oldest" ? value : "score";
              replaceParams({ sort: nextSort, page: 1 });
            }}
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
