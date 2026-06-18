const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const companyResearch = [2, 5, 3, 8, 12, 4, 1] as const;
const matchDistribution = [
  { label: "50-60%", value: 5 },
  { label: "60-70%", value: 15 },
  { label: "70-80%", value: 45 },
  { label: "80-90%", value: 85 },
  { label: "90-100%", value: 35 },
] as const;

function gridLines(
  startX: number,
  endX: number,
  values: readonly number[],
  scale: number,
  bottomY: number,
): React.ReactElement[] {
  return values.map((value) => {
    const y = bottomY - value * scale;

    return (
      <g key={value}>
        <line
          x1={startX}
          x2={endX}
          y1={y}
          y2={y}
          className="stroke-border"
          strokeDasharray="4 4"
        />
        <text
          x={startX - 10}
          y={y + 4}
          textAnchor="end"
          className="fill-current text-xs text-text-muted"
        >
          {value}
        </text>
      </g>
    );
  });
}

function CompanyResearchChart(): React.ReactElement {
  const startX = 62;
  const endX = 600;
  const bottomY = 278;
  const scale = 18;
  const barWidth = 38;
  const gap = (endX - startX - barWidth * companyResearch.length) / 6;

  return (
    <section
      aria-labelledby="company-research-activity-title"
      className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7"
    >
      <h2
        id="company-research-activity-title"
        className="text-lg font-semibold text-text-primary"
      >
        Company Research Activity
      </h2>
      <svg
        role="img"
        aria-label="Company research activity by weekday"
        viewBox="0 0 640 330"
        className="mt-10 h-80 w-full overflow-visible"
      >
        {gridLines(startX, endX, [0, 3, 6, 9, 12], scale, bottomY)}
        {companyResearch.map((value, index) => {
          const height = value * scale;
          const x = startX + index * (barWidth + gap) + 18;

          return (
            <rect
              key={weekdays[index]}
              x={x}
              y={bottomY - height}
              width={barWidth}
              height={height}
              rx="5"
              className="fill-info"
            />
          );
        })}
        {weekdays.map((day, index) => {
          const x = startX + index * (barWidth + gap) + 37;

          return (
            <text
              key={day}
              x={x}
              y="310"
              textAnchor="middle"
              className="fill-current text-xs text-text-muted"
            >
              {day}
            </text>
          );
        })}
      </svg>
    </section>
  );
}

function JobsFoundChart(): React.ReactElement {
  return (
    <section
      aria-labelledby="jobs-found-title"
      className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7"
    >
      <h2
        id="jobs-found-title"
        className="text-lg font-semibold text-text-primary"
      >
        Jobs Found Over Time
      </h2>
      <svg
        role="img"
        aria-label="Jobs found over time by weekday"
        viewBox="0 0 800 340"
        className="mt-8 h-80 w-full overflow-visible"
      >
        <defs>
          <linearGradient id="jobs-found-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {gridLines(60, 765, [0, 25, 50, 75, 100], 2.4, 278)}
        <path
          d="M60 246 C115 180 145 154 190 150 C250 147 295 202 355 180 C425 154 462 86 540 70 C602 57 641 118 680 170 C710 210 746 233 765 250 L765 278 L60 278 Z"
          fill="url(#jobs-found-fill)"
        />
        <path
          d="M60 246 C115 180 145 154 190 150 C250 147 295 202 355 180 C425 154 462 86 540 70 C602 57 641 118 680 170 C710 210 746 233 765 250"
          className="stroke-accent"
          fill="none"
          strokeLinecap="round"
          strokeWidth="3"
        />
        {weekdays.map((day, index) => (
          <text
            key={day}
            x={60 + index * 117.5}
            y="320"
            textAnchor="middle"
            className="fill-current text-xs text-text-muted"
          >
            {day}
          </text>
        ))}
      </svg>
    </section>
  );
}

function MatchDistributionChart(): React.ReactElement {
  const startX = 70;
  const bottomY = 278;
  const barWidth = 42;
  const gap = 48;

  return (
    <section
      aria-labelledby="match-distribution-title"
      className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7"
    >
      <h2
        id="match-distribution-title"
        className="text-lg font-semibold text-text-primary"
      >
        Match Score Distribution
      </h2>
      <svg
        role="img"
        aria-label="Match score distribution by score range"
        viewBox="0 0 500 340"
        className="mt-8 h-80 w-full overflow-visible"
      >
        {gridLines(58, 470, [0, 25, 50, 75, 100], 2.4, bottomY)}
        {matchDistribution.map((item, index) => {
          const height = item.value * 2.4;
          const x = startX + index * (barWidth + gap);

          return (
            <rect
              key={item.label}
              x={x}
              y={bottomY - height}
              width={barWidth}
              height={height}
              rx="5"
              className="fill-success"
            />
          );
        })}
        {matchDistribution.map((item, index) => (
          <text
            key={item.label}
            x={startX + index * (barWidth + gap) + barWidth / 2}
            y="320"
            textAnchor="middle"
            className="fill-current text-xs text-text-muted"
          >
            {item.label}
          </text>
        ))}
      </svg>
    </section>
  );
}

type AnalyticsChartsProps = {
  recentActivity: React.ReactNode;
};

export function AnalyticsCharts({
  recentActivity,
}: AnalyticsChartsProps): React.ReactElement {
  return (
    <div className="grid gap-6 xl:grid-cols-6">
      <div className="xl:col-span-3">{recentActivity}</div>
      <div className="xl:col-span-3">
        <CompanyResearchChart />
      </div>
      <div className="xl:col-span-4">
        <JobsFoundChart />
      </div>
      <div className="xl:col-span-2">
        <MatchDistributionChart />
      </div>
    </div>
  );
}
