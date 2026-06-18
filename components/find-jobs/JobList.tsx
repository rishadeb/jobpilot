import { JobFilters } from "@/components/find-jobs/JobFilters";
import { JobsTable, type JobRow } from "@/components/find-jobs/JobsTable";

type MatchFilter = "all" | "high" | "low";
type SortOption = "score" | "newest" | "oldest";

export type JobFiltersState = {
  query: string;
  matchFilter: MatchFilter;
  page: number;
  sort: SortOption;
};

type JobListProps = {
  jobs: JobRow[];
  total: number;
  filters: JobFiltersState;
  pageSize: number;
  hasLoadError: boolean;
};

function emptyMessage(filters: JobFiltersState, hasLoadError: boolean): string {
  if (hasLoadError) {
    return "Could not load jobs. Refresh the page and try again.";
  }

  if (filters.query || filters.matchFilter !== "all") {
    return "No jobs match these filters yet.";
  }

  return "No saved jobs yet. Run a search to find matches.";
}

export function JobList({
  jobs,
  total,
  filters,
  pageSize,
  hasLoadError,
}: JobListProps): React.ReactElement {
  return (
    <>
      <JobFilters
        key={filters.query}
        query={filters.query}
        matchFilter={filters.matchFilter}
        sort={filters.sort}
      />
      <JobsTable
        jobs={jobs}
        total={total}
        page={filters.page}
        pageSize={pageSize}
        filters={filters}
        emptyMessage={emptyMessage(filters, hasLoadError)}
      />
    </>
  );
}
