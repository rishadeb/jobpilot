import Link from "next/link";

import type { JobFiltersState } from "@/components/find-jobs/JobList";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";

export type JobRow = {
  id: string;
  company: string;
  role: string;
  matchScore: number;
  salary: string;
  dateFound: string;
};

type JobsTableProps = {
  jobs: JobRow[];
  total: number;
  page: number;
  pageSize: number;
  filters: JobFiltersState;
  emptyMessage: string;
};

function CompanyIcon(): React.ReactElement {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface-secondary text-text-secondary">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M5 20V9h6v11M11 5h7v15M3 20h18" />
        <path d="M7.5 12h1M7.5 15h1M14 9h1M14 12h1M14 15h1" />
      </svg>
    </span>
  );
}

function scoreColor(score: number): string {
  if (score >= 90) {
    return "bg-success";
  }

  if (score >= 80) {
    return "bg-info-medium";
  }

  return "bg-warning";
}

function MatchScore({ score }: { score: number }): React.ReactElement {
  return (
    <div className="flex min-w-52 items-center gap-3">
      <span className="h-1.5 w-28 overflow-hidden rounded-full bg-border">
        <span
          className={`block h-full rounded-full ${scoreColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </span>
      <span className="text-base font-semibold text-text-dark">{score}%</span>
    </div>
  );
}

export function JobsTable({
  jobs,
  total,
  page,
  pageSize,
  filters,
  emptyMessage,
}: JobsTableProps): React.ReactElement {
  return (
    <section
      aria-label="Job matches"
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1040px] border-collapse">
          <thead className="bg-surface-secondary">
            <tr className="border-b border-border">
              <th className="w-[22%] px-7 py-5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Company
              </th>
              <th className="w-[28%] px-7 py-5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Role
              </th>
              <th className="w-[20%] px-7 py-5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Match Score
              </th>
              <th className="w-[17%] px-7 py-5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Salary Est.
              </th>
              <th className="w-[13%] px-7 py-5 text-right text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Date Found
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.length > 0 ? (
              jobs.map((job) => (
                <tr
                  key={job.id}
                  className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-secondary"
                >
                  <td className="px-7 py-5">
                    <Link
                      href={`/find-jobs/${job.id}`}
                      prefetch={false}
                      className="flex items-center gap-4"
                    >
                      <CompanyIcon />
                      <span className="text-base font-semibold text-text-primary">
                        {job.company}
                      </span>
                    </Link>
                  </td>
                  <td className="px-7 py-5">
                    <Link
                      href={`/find-jobs/${job.id}`}
                      prefetch={false}
                      className="text-base font-medium text-text-dark transition-colors hover:text-accent"
                    >
                      {job.role}
                    </Link>
                  </td>
                  <td className="px-7 py-5">
                    <MatchScore score={job.matchScore} />
                  </td>
                  <td className="whitespace-nowrap px-7 py-5 text-base text-text-dark">
                    {job.salary}
                  </td>
                  <td className="whitespace-nowrap px-7 py-5 text-right text-base text-text-secondary">
                    {job.dateFound}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-7 py-12 text-center text-sm font-medium text-text-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <JobsPagination
        total={total}
        page={page}
        pageSize={pageSize}
        filters={filters}
      />
    </section>
  );
}
