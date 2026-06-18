import { redirect } from "next/navigation";

import {
  type JobRow,
} from "@/components/find-jobs/JobsTable";
import { JobList } from "@/components/find-jobs/JobList";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { createInsforgeServer } from "@/lib/insforge-server";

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

export default async function FindJobsPage(): Promise<React.ReactNode> {
  const insforge = await createInsforgeServer();
  const { data: authData, error: authError } =
    await insforge.auth.getCurrentUser();
  const user = authData.user;

  if (authError || !user) {
    redirect("/login");
  }

  const { data: rawJobs } = await insforge.database
    .from("jobs")
    .select("id, company, title, match_score, salary, found_at")
    .eq("user_id", user.id)
    .order("found_at", { ascending: false });

  const dbJobs = (rawJobs ?? []) as DbJob[];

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
        <JobList jobs={jobs} />
      </div>
    </main>
  );
}
