type JobsPaginationProps = {
  total: number;
  page: number;
  pageSize: number;
};

export function JobsPagination({
  total,
  page,
  pageSize,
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
        <button
          type="button"
          disabled={page <= 1}
          className="min-h-10 rounded-md border border-border bg-surface px-4 text-sm font-medium text-text-muted shadow-sm disabled:cursor-not-allowed"
        >
          Previous
        </button>
        {pages.map((p, i) =>
          typeof p === "string" ? (
            <span
              key={`ellipsis-${i}`}
              aria-hidden="true"
              className="flex min-h-10 min-w-10 items-center justify-center text-sm text-text-muted"
            >
              ...
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? "page" : undefined}
              className={`min-h-10 min-w-10 rounded-md border px-3 text-sm font-medium shadow-sm transition-colors ${
                p === page
                  ? "border-accent-light bg-accent-muted text-accent"
                  : "border-border bg-surface text-text-dark hover:border-accent"
              }`}
            >
              {p}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={page >= totalPages}
          className="min-h-10 rounded-md border border-border bg-surface px-4 text-sm font-medium text-text-dark shadow-sm transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          Next
        </button>
      </nav>
    </footer>
  );
}
