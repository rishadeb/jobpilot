"use client";

import { useState, useMemo } from "react";

import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsTable, type JobRow } from "@/components/find-jobs/JobsTable";

const PAGE_SIZE = 20;

type MatchFilter = "all" | "high" | "low";
type SortOption = "score" | "newest" | "oldest";

type JobListProps = {
  jobs: JobRow[];
};

function applyFilters(
  jobs: JobRow[],
  query: string,
  matchFilter: MatchFilter,
  sort: SortOption,
): JobRow[] {
  let result = jobs;

  if (query) {
    const q = query.toLowerCase();
    result = result.filter(
      (job) =>
        job.company.toLowerCase().includes(q) ||
        job.role.toLowerCase().includes(q),
    );
  }

  if (matchFilter === "high") {
    result = result.filter((job) => job.matchScore >= 80);
  } else if (matchFilter === "low") {
    result = result.filter((job) => job.matchScore < 80);
  }

  result = [...result].sort((a, b) => {
    if (sort === "score") {
      return b.matchScore - a.matchScore;
    }

    if (sort === "newest") {
      return b.dateFound.localeCompare(a.dateFound);
    }

    return a.dateFound.localeCompare(b.dateFound);
  });

  return result;
}

export function JobList({ jobs }: JobListProps): React.ReactElement {
  const [query, setQuery] = useState("");
  const [matchFilter, setMatchFilter] = useState<MatchFilter>("all");
  const [sort, setSort] = useState<SortOption>("score");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => applyFilters(jobs, query, matchFilter, sort),
    [jobs, query, matchFilter, sort],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const paged = filtered.slice(start, start + PAGE_SIZE);

  return (
    <>
      <JobFilters
        query={query}
        matchFilter={matchFilter}
        sort={sort}
        onQueryChange={(q) => {
          setQuery(q);
          setPage(1);
        }}
        onMatchFilterChange={(f) => {
          setMatchFilter(f);
          setPage(1);
        }}
        onSortChange={(s) => {
          setSort(s);
          setPage(1);
        }}
      />
      <JobsTable
        jobs={paged}
        total={filtered.length}
        page={safePage}
        pageSize={PAGE_SIZE}
      />
    </>
  );
}
