type StatCard = {
  label: string;
  value: string;
  trend?: string;
  trendLabel: string;
};

export type DashboardStats = {
  averageMatchRate: number;
  companiesResearched: number;
  jobsThisWeek: number;
  totalJobsFound: number;
};

type StatsBarProps = {
  stats: DashboardStats;
};

function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

function buildStatCards(stats: DashboardStats): StatCard[] {
  return [
    {
      label: "Total Jobs Found",
      value: String(stats.totalJobsFound),
      trendLabel: "All saved jobs",
    },
    {
      label: "Avg. Match Rate",
      value: formatPercent(stats.averageMatchRate),
      trendLabel: "Across saved jobs",
    },
    {
      label: "Companies Researched",
      value: String(stats.companiesResearched),
      trendLabel: "With research dossier",
    },
    {
      label: "Jobs This Week",
      value: String(stats.jobsThisWeek),
      trendLabel: "Last 7 days",
    },
  ];
}

export function StatsBar({ stats }: StatsBarProps): React.ReactElement {
  const statCards = buildStatCards(stats);

  return (
    <section
      aria-label="Dashboard stats"
      className="grid gap-6 md:grid-cols-2 xl:grid-cols-4"
    >
      {statCards.map((stat) => (
        <article
          key={stat.label}
          className="min-h-36 rounded-xl border border-border bg-surface p-6 shadow-sm"
        >
          <h2 className="text-sm font-semibold text-text-secondary">
            {stat.label}
          </h2>
          <p className="mt-2 text-3xl font-semibold leading-9 text-text-primary">
            {stat.value}
          </p>
          <p className="mt-3 flex items-center gap-3 text-sm text-text-muted">
            {stat.trend ? (
              <span className="rounded-sm bg-success-lightest px-2 py-0.5 text-xs font-semibold text-success-darker">
                {stat.trend}
              </span>
            ) : null}
            <span>{stat.trendLabel}</span>
          </p>
        </article>
      ))}
    </section>
  );
}
