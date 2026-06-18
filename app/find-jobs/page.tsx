import { redirect } from "next/navigation";

import { type JobFiltersState, JobList } from "@/components/find-jobs/JobList";
import { type JobRow } from "@/components/find-jobs/JobsTable";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { createInsforgeServer } from "@/lib/insforge-server";
import { MATCH_THRESHOLD } from "@/lib/utils";

const PAGE_SIZE = 20;

type SearchParams = {
  q?: string | string[];
  match?: string | string[];
  page?: string | string[];
  sort?: string | string[];
};

function relativeDate(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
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

type DbJob = {
  id: string;
  company: string;
  title: string;
  match_score: number;
  salary: string | null;
  found_at: string;
};

function isDbJob(value: unknown): value is DbJob {
  if (!value || typeof value !== "object") {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "company" in value &&
    typeof value.company === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "match_score" in value &&
    typeof value.match_score === "number" &&
    "salary" in value &&
    (typeof value.salary === "string" || value.salary === null) &&
    "found_at" in value &&
    typeof value.found_at === "string"
  );
}

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

function parseSearchParams(params: SearchParams): JobFiltersState {
  const query = firstParam(params.q).trim().slice(0, 120);
  const match = firstParam(params.match);
  const sort = firstParam(params.sort);
  const pageValue = Number(firstParam(params.page));

  return {
    query,
    matchFilter: match === "high" || match === "low" ? match : "all",
    sort: sort === "newest" || sort === "oldest" ? sort : "score",
    page: Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1,
  };
}

function searchPattern(query: string): string {
  const safeQuery = query.replace(/[,%()]/g, " ").trim().replace(/\s+/g, "%");
  return `%${safeQuery}%`;
}

function canonicalFindJobsUrl(filters: JobFiltersState): string {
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

  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  const queryString = params.toString();
  return queryString ? `/find-jobs?${queryString}` : "/find-jobs";
}

export default async function FindJobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<React.ReactNode> {
  const filters = parseSearchParams(await searchParams);
  const insforge = await createInsforgeServer();
  const { data: authData, error: authError } =
    await insforge.auth.getCurrentUser();
  const user = authData.user;

  if (authError || !user) {
    redirect("/login");
  }

  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  let query = insforge.database
    .from("jobs")
    .select("id, company, title, match_score, salary, found_at", {
      count: "exact",
    })
    .eq("user_id", user.id);

  if (filters.matchFilter === "high") {
    query = query.gte("match_score", MATCH_THRESHOLD);
  } else if (filters.matchFilter === "low") {
    query = query.lt("match_score", MATCH_THRESHOLD);
  }

  if (filters.query) {
    const pattern = searchPattern(filters.query);
    query = query.or(`company.ilike.${pattern},title.ilike.${pattern}`);
  }

  if (filters.sort === "newest") {
    query = query.order("found_at", { ascending: false });
  } else if (filters.sort === "oldest") {
    query = query.order("found_at", { ascending: true });
  } else {
    query = query
      .order("match_score", { ascending: false })
      .order("found_at", { ascending: false });
  }

  const { data: rawJobs, count, error: jobsError } = await query.range(
    from,
    to,
  );

  if (jobsError) {
    console.error("[find-jobs/page]", jobsError);
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (filters.page > totalPages) {
    redirect(canonicalFindJobsUrl({ ...filters, page: totalPages }));
  }

  const dbJobs = Array.isArray(rawJobs) ? rawJobs.filter(isDbJob) : [];

  const jobs: JobRow[] = dbJobs.map((job) => ({
    id: job.id,
    company: job.company,
    role: job.title,
    matchScore: job.match_score,
    salary: job.salary ?? "Not listed",
    dateFound: relativeDate(job.found_at),
  }));

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 sm:py-10 lg:px-12">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <SearchControls userId={user.id} />
        <JobList
          jobs={jobs}
          total={total}
          filters={filters}
          pageSize={PAGE_SIZE}
          hasLoadError={Boolean(jobsError)}
        />
      </div>
    </main>
  );
}
