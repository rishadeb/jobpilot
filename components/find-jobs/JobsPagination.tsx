import Link from "next/link";

import type { JobFiltersState } from "@/components/find-jobs/JobList";

type JobsPaginationProps = {
  total: number;
  page: number;
  pageSize: number;
  filters: JobFiltersState;
};

function pageHref(filters: JobFiltersState, page: number): string {
  const params = new URLSearchParams();

  if (filters.query) {
    params.set("q", filters.query);
  }

  if (filters.matchFilter !== "all") {
    params.set("match", filters.matchFilter);
  }

  if (filters.sort !== "score") {
    params.set("sort", filters.sort);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const queryString = params.toString();
  return queryString ? `/find-jobs?${queryString}` : "/find-jobs";
}

function DisabledPageButton({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <span className="flex min-h-10 items-center rounded-md border border-border bg-surface px-4 text-sm font-medium text-text-muted opacity-60 shadow-sm">
      {children}
    </span>
  );
}

export function JobsPagination({
  total,
  page,
  pageSize,
  filters,
}: JobsPaginationProps): React.ReactElement {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const pages: (string | number)[] = [];

  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= page - 1 && i <= page + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <footer className="flex flex-col gap-4 border-t border-border px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
      <p className="text-sm text-text-secondary">
        Showing{" "}
        <strong className="font-semibold text-text-primary">{start}</strong> to{" "}
        <strong className="font-semibold text-text-primary">{end}</strong> of{" "}
        <strong className="font-semibold text-text-primary">{total}</strong>{" "}
        results
      </p>

      <nav aria-label="Jobs pagination" className="flex flex-wrap gap-2">
        {page <= 1 ? (
          <DisabledPageButton>Previous</DisabledPageButton>
        ) : (
          <Link
            href={pageHref(filters, page - 1)}
            scroll={false}
            className="flex min-h-10 items-center rounded-md border border-border bg-surface px-4 text-sm font-medium text-text-dark shadow-sm transition-colors hover:border-accent"
          >
            Previous
          </Link>
        )}
        {pages.map((p, i) =>
          typeof p === "string" ? (
            <span
              key={`ellipsis-${i}`}
              aria-hidden="true"
              className="flex min-h-10 min-w-10 items-center justify-center text-sm text-text-muted"
            >
              ...
            </span>
          ) : p === page ? (
            <span
              key={p}
              aria-current="page"
              className="flex min-h-10 min-w-10 items-center justify-center rounded-md border border-accent-light bg-accent-muted px-3 text-sm font-medium text-accent shadow-sm"
            >
              {p}
            </span>
          ) : (
            <Link
              key={p}
              href={pageHref(filters, p)}
              scroll={false}
              className="flex min-h-10 min-w-10 items-center justify-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-text-dark shadow-sm transition-colors hover:border-accent"
            >
              {p}
            </Link>
          ),
        )}
        {page >= totalPages ? (
          <DisabledPageButton>Next</DisabledPageButton>
        ) : (
          <Link
            href={pageHref(filters, page + 1)}
            scroll={false}
            className="flex min-h-10 items-center rounded-md border border-border bg-surface px-4 text-sm font-medium text-text-dark shadow-sm transition-colors hover:border-accent"
          >
            Next
          </Link>
        )}
      </nav>
    </footer>
  );
}
