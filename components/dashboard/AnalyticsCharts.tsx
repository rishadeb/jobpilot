"use client";

import type { ReactElement, ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import type {
  AnalyticsTimePoint,
  DashboardAnalytics,
  MatchDistributionPoint,
} from "@/lib/dashboard-analytics";

const axisTick = {
  fill: "var(--color-text-muted)",
  fontSize: 12,
};

function hasChartData(
  data: readonly AnalyticsTimePoint[] | readonly MatchDistributionPoint[],
): boolean {
  return data.some((point) => point.value > 0);
}

function EmptyState(): ReactElement {
  return (
    <div className="flex h-full items-center justify-center rounded-md border border-border bg-surface-secondary px-6 text-center text-sm font-medium text-text-muted">
      No analytics data yet.
    </div>
  );
}

type ChartCardProps = {
  ariaLabel: string;
  children: ReactNode;
  title: string;
  titleId: string;
};

function ChartCard({
  ariaLabel,
  children,
  title,
  titleId,
}: ChartCardProps): ReactElement {
  return (
    <section
      aria-labelledby={titleId}
      className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7"
    >
      <h2 id={titleId} className="text-lg font-semibold text-text-primary">
        {title}
      </h2>
      <div aria-label={ariaLabel} className="mt-8 h-80 w-full" role="img">
        {children}
      </div>
    </section>
  );
}

type CompanyResearchChartProps = {
  data: AnalyticsTimePoint[];
};

function CompanyResearchChart({
  data,
}: CompanyResearchChartProps): ReactElement {
  return (
    <ChartCard
      ariaLabel="Company research activity by day for the last 7 days"
      title="Company Research Activity"
      titleId="company-research-activity-title"
    >
      {hasChartData(data) ? (
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={data} margin={{ bottom: 6, left: -16, right: 8 }}>
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="label"
              interval={0}
              tick={axisTick}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={axisTick}
              tickLine={false}
              width={42}
            />
            <Bar
              barSize={38}
              dataKey="value"
              fill="var(--color-info)"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <EmptyState />
      )}
    </ChartCard>
  );
}

type JobsFoundChartProps = {
  data: AnalyticsTimePoint[];
};

function JobsFoundChart({ data }: JobsFoundChartProps): ReactElement {
  return (
    <ChartCard
      ariaLabel="Jobs found over time for the last 30 days"
      title="Jobs Found Over Time"
      titleId="jobs-found-title"
    >
      {hasChartData(data) ? (
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={data} margin={{ bottom: 6, left: -16, right: 10 }}>
            <defs>
              <linearGradient id="jobs-found-fill" x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--color-accent)"
                  stopOpacity={0.22}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-accent)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="label"
              interval={4}
              minTickGap={12}
              tick={axisTick}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={axisTick}
              tickLine={false}
              width={42}
            />
            <Area
              dataKey="value"
              fill="url(#jobs-found-fill)"
              stroke="var(--color-accent)"
              strokeWidth={3}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <EmptyState />
      )}
    </ChartCard>
  );
}

type MatchDistributionChartProps = {
  data: MatchDistributionPoint[];
};

function MatchDistributionChart({
  data,
}: MatchDistributionChartProps): ReactElement {
  return (
    <ChartCard
      ariaLabel="Match score distribution by score range"
      title="Match Score Distribution"
      titleId="match-distribution-title"
    >
      {hasChartData(data) ? (
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={data} margin={{ bottom: 6, left: -16, right: 8 }}>
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="label"
              interval={0}
              tick={axisTick}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={axisTick}
              tickLine={false}
              width={42}
            />
            <Bar
              barSize={42}
              dataKey="value"
              fill="var(--color-success)"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <EmptyState />
      )}
    </ChartCard>
  );
}

type AnalyticsChartsProps = {
  analytics: DashboardAnalytics;
  recentActivity: ReactNode;
};

export function AnalyticsCharts({
  analytics,
  recentActivity,
}: AnalyticsChartsProps): ReactElement {
  return (
    <div className="grid gap-6 xl:grid-cols-6">
      <div className="xl:col-span-3">{recentActivity}</div>
      <div className="xl:col-span-3">
        <CompanyResearchChart data={analytics.companyResearchActivity} />
      </div>
      <div className="xl:col-span-4">
        <JobsFoundChart data={analytics.jobsFoundOverTime} />
      </div>
      <div className="xl:col-span-2">
        <MatchDistributionChart data={analytics.matchScoreDistribution} />
      </div>
    </div>
  );
}
