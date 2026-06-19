import { redirect } from "next/navigation";

import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";
import {
  type RecentActivityEntry,
  RecentActivity,
} from "@/components/dashboard/RecentActivity";
import { type DashboardStats, StatsBar } from "@/components/dashboard/StatsBar";
import { buildDashboardAnalytics } from "@/lib/dashboard-analytics";
import { createInsforgeServer } from "@/lib/insforge-server";

const ACTIVITY_LIMIT = 5;
const ACTIVITY_QUERY_LIMIT = 20;

type DashboardJob = {
  company: string;
  company_research: unknown;
  found_at: string;
  id: string;
  match_score: number;
};

type DashboardAgentRun = {
  completed_at: string;
  id: string;
  job_title_searched: string;
  jobs_found: number;
};

type ResearchLog = {
  created_at: string;
  job_id: string;
};

type ActivityItem = RecentActivityEntry & {
  occurredAtMs: number;
};

function isDashboardJob(value: unknown): value is DashboardJob {
  if (!value || typeof value !== "object") {
    return false;
  }

  return (
    "company" in value &&
    typeof value.company === "string" &&
    "company_research" in value &&
    "found_at" in value &&
    typeof value.found_at === "string" &&
    "id" in value &&
    typeof value.id === "string" &&
    "match_score" in value &&
    typeof value.match_score === "number"
  );
}

function isDashboardAgentRun(value: unknown): value is DashboardAgentRun {
  if (!value || typeof value !== "object") {
    return false;
  }

  return (
    "completed_at" in value &&
    typeof value.completed_at === "string" &&
    "id" in value &&
    typeof value.id === "string" &&
    "job_title_searched" in value &&
    typeof value.job_title_searched === "string" &&
    "jobs_found" in value &&
    typeof value.jobs_found === "number"
  );
}

function isResearchLog(value: unknown): value is ResearchLog {
  if (!value || typeof value !== "object") {
    return false;
  }

  return (
    "created_at" in value &&
    typeof value.created_at === "string" &&
    "job_id" in value &&
    typeof value.job_id === "string"
  );
}

function average(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  const total = values.reduce((sum, value) => sum + value, 0);
  return total / values.length;
}

function isWithinLastSevenDays(date: string, now: number): boolean {
  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return false;
  }

  return timestamp >= now - 7 * 24 * 60 * 60 * 1000;
}

function buildDashboardStats(jobs: DashboardJob[]): DashboardStats {
  const now = Date.now();

  return {
    averageMatchRate: average(jobs.map((job) => job.match_score)),
    companiesResearched: jobs.filter(
      (job) =>
        job.company_research !== null && job.company_research !== undefined,
    ).length,
    jobsThisWeek: jobs.filter((job) => isWithinLastSevenDays(job.found_at, now))
      .length,
    totalJobsFound: jobs.length,
  };
}

function timestampMs(date: string): number | null {
  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return null;
  }

  return timestamp;
}

function relativeTime(date: string, now: number): string {
  const timestamp = timestampMs(date);

  if (timestamp === null) {
    return "Recently";
  }

  const diffMs = Math.max(0, now - timestamp);
  const diffMins = Math.floor(diffMs / 60_000);

  if (diffMins < 1) {
    return "Just now";
  }

  if (diffMins < 60) {
    return `${diffMins}m ago`;
  }

  const diffHours = Math.floor(diffMins / 60);

  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays === 1) {
    return "Yesterday";
  }

  return `${diffDays} days ago`;
}

function jobCountLabel(count: number): string {
  return count === 1 ? "job" : "jobs";
}

function buildResearchLogMap(logs: ResearchLog[]): Map<string, string> {
  const logsByJobId = new Map<string, string>();

  for (const log of logs) {
    if (!logsByJobId.has(log.job_id)) {
      logsByJobId.set(log.job_id, log.created_at);
    }
  }

  return logsByJobId;
}

function buildRecentActivities(
  runs: DashboardAgentRun[],
  jobs: DashboardJob[],
  researchLogs: ResearchLog[],
): RecentActivityEntry[] {
  const now = Date.now();
  const logsByJobId = buildResearchLogMap(researchLogs);
  const runActivities: ActivityItem[] = runs.flatMap((run) => {
    const occurredAtMs = timestampMs(run.completed_at);

    if (occurredAtMs === null) {
      return [];
    }

    return [
      {
        activity: `Found ${run.jobs_found} ${jobCountLabel(run.jobs_found)} for ${run.job_title_searched}`,
        id: `run-${run.id}`,
        occurredAtMs,
        timestamp: relativeTime(run.completed_at, now),
        tone: "info",
      },
    ];
  });
  const researchActivities: ActivityItem[] = jobs.flatMap((job) => {
    if (job.company_research === null || job.company_research === undefined) {
      return [];
    }

    const occurredAt = logsByJobId.get(job.id) ?? job.found_at;
    const occurredAtMs = timestampMs(occurredAt);

    if (occurredAtMs === null) {
      return [];
    }

    return [
      {
        activity: `Researched ${job.company}`,
        id: `research-${job.id}`,
        occurredAtMs,
        timestamp: relativeTime(occurredAt, now),
        tone: "success",
      },
    ];
  });

  return [...runActivities, ...researchActivities]
    .sort((first, second) => second.occurredAtMs - first.occurredAtMs)
    .slice(0, ACTIVITY_LIMIT)
    .map(({ activity, id, timestamp, tone }) => ({
      activity,
      id,
      timestamp,
      tone,
    }));
}

export default async function DashboardPage(): Promise<React.ReactNode> {
  const insforge = await createInsforgeServer();
  const { data: authData, error: authError } =
    await insforge.auth.getCurrentUser();
  const user = authData.user;

  if (authError || !user) {
    redirect("/login");
  }

  const { data: rawJobs, error: jobsError } = await insforge.database
    .from("jobs")
    .select("id, company, match_score, company_research, found_at")
    .eq("user_id", user.id);

  const { data: rawRuns, error: runsError } = await insforge.database
    .from("agent_runs")
    .select("id, job_title_searched, jobs_found, completed_at")
    .eq("user_id", user.id)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(ACTIVITY_QUERY_LIMIT);

  const { data: rawResearchLogs, error: researchLogsError } =
    await insforge.database
      .from("agent_logs")
      .select("job_id, created_at")
      .eq("user_id", user.id)
      .eq("level", "success")
      .like("message", "Saved company research%")
      .order("created_at", { ascending: false });

  if (jobsError) {
    console.error("[dashboard/page]", jobsError);
  }

  if (runsError) {
    console.error("[dashboard/page/runs]", runsError);
  }

  if (researchLogsError) {
    console.error("[dashboard/page/research-logs]", researchLogsError);
  }

  const jobs = Array.isArray(rawJobs) ? rawJobs.filter(isDashboardJob) : [];
  const runs = Array.isArray(rawRuns)
    ? rawRuns.filter(isDashboardAgentRun)
    : [];
  const researchLogs = Array.isArray(rawResearchLogs)
    ? rawResearchLogs.filter(isResearchLog)
    : [];
  const stats = buildDashboardStats(jobsError ? [] : jobs);
  const activities = buildRecentActivities(
    runsError ? [] : runs,
    jobsError ? [] : jobs,
    researchLogsError ? [] : researchLogs,
  );
  const analytics = buildDashboardAnalytics(
    jobsError ? [] : jobs,
    researchLogsError ? [] : researchLogs,
  );

  return (
    <main className="min-h-screen bg-background px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <StatsBar stats={stats} />
        <AnalyticsCharts
          analytics={analytics}
          recentActivity={<RecentActivity activities={activities} />}
        />
      </div>
    </main>
  );
}
