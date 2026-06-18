import { JobDetailsIcon } from "@/components/job-details/JobDetailsIcon";

type JobInfoProps = {
  company: string;
  dateFound: string;
  jobPostUrl: string | null;
  jobType: string;
  location: string;
  matchScore: number;
  salary: string;
  title: string;
};

type InfoCardProps = {
  icon: "briefcase" | "calendar" | "dollar-sign" | "map-pin";
  iconClassName: string;
  label: string;
  value: React.ReactNode;
};

function scoreBadgeClass(score: number): string {
  if (score >= 80) {
    return "bg-success-lightest text-success-foreground";
  }

  if (score >= 60) {
    return "bg-info-lightest text-info-foreground";
  }

  return "bg-accent-muted text-warning";
}

function InfoCard({
  icon,
  iconClassName,
  label,
  value,
}: InfoCardProps): React.ReactElement {
  return (
    <article className="flex min-h-20 items-center gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm">
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-md ${iconClassName}`}
      >
        <JobDetailsIcon name={icon} className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-base font-semibold text-text-primary">
          {value}
        </span>
        <span className="mt-1 block text-xs font-semibold uppercase tracking-wide text-text-muted">
          {label}
        </span>
      </span>
    </article>
  );
}

export function JobInfo({
  company,
  dateFound,
  jobPostUrl,
  jobType,
  location,
  matchScore,
  salary,
  title,
}: JobInfoProps): React.ReactElement {
  return (
    <>
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-5">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-secondary text-text-muted">
              <JobDetailsIcon name="building" className="size-8" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-semibold text-text-primary sm:text-3xl">
                {title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-base font-semibold text-text-secondary">
                <span>{company}</span>
                <span aria-hidden="true" className="text-text-muted">
                  &bull;
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${scoreBadgeClass(matchScore)}`}
                >
                  {matchScore}% Match Score
                </span>
              </div>
            </div>
          </div>

          {jobPostUrl ? (
            <a
              href={jobPostUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-semibold text-text-primary shadow-sm transition-colors hover:border-accent hover:bg-surface-secondary"
            >
              <JobDetailsIcon name="external-link" className="size-4" />
              View Job Post
            </a>
          ) : (
            <span className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-semibold text-text-muted shadow-sm">
              View Job Post
            </span>
          )}
        </div>
      </section>

      <section
        aria-label="Job summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <InfoCard
          icon="dollar-sign"
          iconClassName="bg-success-lightest text-success"
          label="Salary Est."
          value={salary}
        />
        <InfoCard
          icon="map-pin"
          iconClassName="bg-info-lightest text-info-medium"
          label="Location"
          value={location}
        />
        <InfoCard
          icon="briefcase"
          iconClassName="bg-accent-muted text-accent"
          label="Job Type"
          value={jobType || <>&mdash;</>}
        />
        <InfoCard
          icon="calendar"
          iconClassName="bg-surface-secondary text-text-secondary"
          label="Date Found"
          value={dateFound}
        />
      </section>
    </>
  );
}
