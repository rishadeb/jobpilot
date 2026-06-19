export type AnalyticsTimePoint = {
  date: string;
  label: string;
  value: number;
};

export type MatchScoreRange =
  | "50-60%"
  | "60-70%"
  | "70-80%"
  | "80-90%"
  | "90-100%";

export type MatchDistributionPoint = {
  label: MatchScoreRange;
  value: number;
};

export type DashboardAnalytics = {
  companyResearchActivity: AnalyticsTimePoint[];
  jobsFoundOverTime: AnalyticsTimePoint[];
  matchScoreDistribution: MatchDistributionPoint[];
};

export type AnalyticsJob = {
  company_research: unknown;
  found_at: string;
  id: string;
  match_score: number;
};

export type AnalyticsResearchLog = {
  created_at: string;
  job_id: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const MATCH_SCORE_RANGES: MatchScoreRange[] = [
  "50-60%",
  "60-70%",
  "70-80%",
  "80-90%",
  "90-100%",
];

function utcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatDateLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

function formatWeekdayLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(date);
}

function buildRecentDays(
  dayCount: number,
  labelFormat: "date" | "weekday",
): AnalyticsTimePoint[] {
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );

  return Array.from({ length: dayCount }, (_, index) => {
    const offset = dayCount - index - 1;
    const date = new Date(todayUtc - offset * DAY_MS);

    return {
      date: utcDateKey(date),
      label:
        labelFormat === "weekday"
          ? formatWeekdayLabel(date)
          : formatDateLabel(date),
      value: 0,
    };
  });
}

function timestampMs(date: string): number | null {
  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return null;
  }

  return timestamp;
}

function applyDateCount(
  points: AnalyticsTimePoint[],
  date: string,
): AnalyticsTimePoint[] {
  const dateKey = date.slice(0, 10);

  return points.map((point) =>
    point.date === dateKey ? { ...point, value: point.value + 1 } : point,
  );
}

function scoreRange(score: number): MatchScoreRange | null {
  if (score < 50) {
    return null;
  }

  if (score < 60) {
    return "50-60%";
  }

  if (score < 70) {
    return "60-70%";
  }

  if (score < 80) {
    return "70-80%";
  }

  if (score < 90) {
    return "80-90%";
  }

  return "90-100%";
}

function buildJobsFoundOverTime(jobs: AnalyticsJob[]): AnalyticsTimePoint[] {
  const points = buildRecentDays(30, "date");
  const cutoff = Date.now() - 30 * DAY_MS;

  return jobs.reduce((series, job) => {
    const timestamp = timestampMs(job.found_at);

    if (timestamp === null || timestamp < cutoff) {
      return series;
    }

    return applyDateCount(series, job.found_at);
  }, points);
}

function buildMatchScoreDistribution(
  jobs: AnalyticsJob[],
): MatchDistributionPoint[] {
  const valuesByRange = new Map<MatchScoreRange, number>();

  for (const job of jobs) {
    const range = scoreRange(job.match_score);

    if (range) {
      valuesByRange.set(range, (valuesByRange.get(range) ?? 0) + 1);
    }
  }

  return MATCH_SCORE_RANGES.map((label) => ({
    label,
    value: valuesByRange.get(label) ?? 0,
  }));
}

function buildResearchLogMap(
  logs: AnalyticsResearchLog[],
): Map<string, string> {
  const logsByJobId = new Map<string, string>();

  for (const log of logs) {
    if (!logsByJobId.has(log.job_id)) {
      logsByJobId.set(log.job_id, log.created_at);
    }
  }

  return logsByJobId;
}

function buildCompanyResearchActivity(
  jobs: AnalyticsJob[],
  researchLogs: AnalyticsResearchLog[],
): AnalyticsTimePoint[] {
  const points = buildRecentDays(7, "weekday");
  const logsByJobId = buildResearchLogMap(researchLogs);
  const cutoff = Date.now() - 7 * DAY_MS;

  return jobs.reduce((series, job) => {
    if (job.company_research === null || job.company_research === undefined) {
      return series;
    }

    const occurredAt = logsByJobId.get(job.id) ?? job.found_at;
    const timestamp = timestampMs(occurredAt);

    if (timestamp === null || timestamp < cutoff) {
      return series;
    }

    return applyDateCount(series, occurredAt);
  }, points);
}

export function buildDashboardAnalytics(
  jobs: AnalyticsJob[],
  researchLogs: AnalyticsResearchLog[],
): DashboardAnalytics {
  return {
    companyResearchActivity: buildCompanyResearchActivity(jobs, researchLogs),
    jobsFoundOverTime: buildJobsFoundOverTime(jobs),
    matchScoreDistribution: buildMatchScoreDistribution(jobs),
  };
}
