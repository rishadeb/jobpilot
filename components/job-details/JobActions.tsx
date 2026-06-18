type JobActionsProps = {
  applyUrl: string | null;
  company: string;
};

export function JobActions({
  applyUrl,
  company,
}: JobActionsProps): React.ReactElement {
  if (!applyUrl) {
    return (
      <span className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-surface-tertiary px-5 text-base font-semibold text-text-muted">
        Apply link unavailable
      </span>
    );
  }

  return (
    <a
      href={applyUrl}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-accent px-5 text-base font-semibold text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark"
    >
      Apply Now at {company}
    </a>
  );
}
