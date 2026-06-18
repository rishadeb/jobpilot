import type { InsForgeClient } from "@insforge/sdk";

import { scoreJobMatch } from "@/agent/matcher";
import {
  detectAdzunaCountry,
  searchAdzunaJobs,
} from "@/lib/adzuna";
import { capturePostHogServerEvent } from "@/lib/posthog-server";
import { MATCH_THRESHOLD } from "@/lib/utils";
import type {
  AdzunaCountry,
  AdzunaJob,
  DiscoverJobsInput,
  FindJobsData,
  FindJobsResult,
  JobMatch,
} from "@/types/jobs";

const currencyByCountry: Record<AdzunaCountry, string> = {
  us: "USD",
  gb: "GBP",
  ca: "CAD",
  au: "AUD",
};

type ProcessingResult =
  | { status: "saved"; matchScore: number }
  | { status: "failed" };

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

function formatAmount(amount: number): string {
  const rounded = Math.round(amount / 1000);
  return `${rounded}k`;
}

export function formatAdzunaSalary(
  job: AdzunaJob,
  country: AdzunaCountry,
): string | null {
  if (job.salaryMin === null && job.salaryMax === null) {
    return null;
  }

  const currency = currencyByCountry[country];
  if (job.salaryMin !== null && job.salaryMax !== null) {
    return `${currency} ${formatAmount(job.salaryMin)} - ${formatAmount(job.salaryMax)}`;
  }

  const amount = job.salaryMin ?? job.salaryMax;
  return amount === null ? null : `${currency} ${formatAmount(amount)}`;
}

export function normalizeJobType(job: AdzunaJob): string {
  const value = `${job.contractTime} ${job.contractType}`.toLowerCase();

  if (value.includes("part_time") || value.includes("part time")) {
    return "parttime";
  }

  if (
    value.includes("contract") ||
    value.includes("temporary") ||
    value.includes("freelance")
  ) {
    return "contract";
  }

  return "fulltime";
}

async function logAgentMessage(
  insforge: InsForgeClient,
  input: {
    runId: string;
    userId: string;
    message: string;
    level: "info" | "success" | "warning" | "error";
    jobId?: string;
  },
): Promise<void> {
  try {
    const { error } = await insforge.database.from("agent_logs").insert({
      run_id: input.runId,
      user_id: input.userId,
      message: input.message,
      level: input.level,
      job_id: input.jobId ?? null,
    });

    if (error) {
      console.error("[agent/adzuna/log]", error);
    }
  } catch (error) {
    console.error("[agent/adzuna/log]", error);
  }
}

async function finishRun(
  insforge: InsForgeClient,
  runId: string,
  userId: string,
  status: "completed" | "failed",
  jobsFound: number,
): Promise<void> {
  const { error } = await insforge.database
    .from("agent_runs")
    .update({
      status,
      jobs_found: jobsFound,
      completed_at: new Date().toISOString(),
    })
    .eq("id", runId)
    .eq("user_id", userId);

  if (error) {
    throw new Error("Could not finalize the search run.");
  }
}

async function mapWithConcurrency<T, R>(
  values: T[],
  concurrency: number,
  mapper: (value: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(values.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < values.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(values[index], index);
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(concurrency, values.length) },
      () => worker(),
    ),
  );

  return results;
}

async function saveScoredJob(
  insforge: InsForgeClient,
  input: DiscoverJobsInput,
  runId: string,
  country: AdzunaCountry,
  job: AdzunaJob,
  match: JobMatch,
): Promise<string> {
  const { data, error } = await insforge.database
    .from("jobs")
    .insert({
      run_id: runId,
      user_id: input.userId,
      source: "search",
      source_url: job.redirectUrl,
      external_apply_url: job.redirectUrl,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: formatAdzunaSalary(job, country),
      job_type: normalizeJobType(job),
      about_role: job.description || null,
      match_score: match.matchScore,
      match_reason: match.matchReason,
      matched_skills: match.matchedSkills,
      missing_skills: match.missingSkills,
      found_at: new Date().toISOString(),
    })
    .select("id")
    .maybeSingle();

  if (error || !data || typeof data.id !== "string") {
    throw new Error("Could not save the scored job.");
  }

  return data.id;
}

export async function discoverJobs(
  insforge: InsForgeClient,
  input: DiscoverJobsInput,
): Promise<FindJobsResult> {
  const country = detectAdzunaCountry(input.location);
  const { data: run, error: runError } = await insforge.database
    .from("agent_runs")
    .insert({
      user_id: input.userId,
      status: "running",
      job_title_searched: input.jobTitle,
      location_searched: input.location,
      jobs_found: 0,
    })
    .select("id")
    .maybeSingle();

  if (runError || !run || typeof run.id !== "string") {
    console.error("[agent/adzuna/create-run]", runError);
    return {
      success: false,
      error: "Could not start the job search.",
    };
  }

  const runId = run.id;
  let discoveredJobs: AdzunaJob[];

  try {
    discoveredJobs = await searchAdzunaJobs(
      input.jobTitle,
      input.location,
      country,
    );
  } catch (error) {
    await logAgentMessage(insforge, {
      runId,
      userId: input.userId,
      message: `Adzuna search failed: ${errorMessage(error)}`,
      level: "error",
    });

    try {
      await finishRun(insforge, runId, input.userId, "failed", 0);
    } catch (finishError) {
      console.error("[agent/adzuna/finalize-search-error]", finishError);
    }

    return {
      success: false,
      data: {
        runId,
        country,
        discoveredCount: 0,
        savedCount: 0,
        strongMatchCount: 0,
        skippedDuplicateCount: 0,
        failedCount: 0,
      },
      error: "The job provider could not complete this search.",
    };
  }

  const sourceUrls = discoveredJobs.map((job) => job.redirectUrl);
  const { data: existingJobs, error: duplicateError } =
    sourceUrls.length === 0
      ? { data: [], error: null }
      : await insforge.database
          .from("jobs")
          .select("source_url")
          .eq("user_id", input.userId)
          .in("source_url", sourceUrls);

  if (duplicateError) {
    await logAgentMessage(insforge, {
      runId,
      userId: input.userId,
      message: "Could not check existing jobs before scoring.",
      level: "error",
    });
    await finishRun(insforge, runId, input.userId, "failed", 0);
    return {
      success: false,
      data: {
        runId,
        country,
        discoveredCount: discoveredJobs.length,
        savedCount: 0,
        strongMatchCount: 0,
        skippedDuplicateCount: 0,
        failedCount: discoveredJobs.length,
      },
      error: "Could not prepare the search results.",
    };
  }

  const existingUrls = new Set(
    (existingJobs ?? []).flatMap((job) =>
      typeof job.source_url === "string" ? [job.source_url] : [],
    ),
  );
  const queuedUrls = new Set<string>();
  const newJobs = discoveredJobs.filter((job) => {
    if (
      existingUrls.has(job.redirectUrl) ||
      queuedUrls.has(job.redirectUrl)
    ) {
      return false;
    }

    queuedUrls.add(job.redirectUrl);
    return true;
  });
  const skippedDuplicateCount = discoveredJobs.length - newJobs.length;

  if (skippedDuplicateCount > 0) {
    await logAgentMessage(insforge, {
      runId,
      userId: input.userId,
      message: `Skipped ${skippedDuplicateCount} previously saved job${skippedDuplicateCount === 1 ? "" : "s"}.`,
      level: "info",
    });
  }

  const processingResults = await mapWithConcurrency(
    newJobs,
    2,
    async (job): Promise<ProcessingResult> => {
      try {
        const match = await scoreJobMatch(job, input.profile);
        const jobId = await saveScoredJob(
          insforge,
          input,
          runId,
          country,
          job,
          match,
        );

        await capturePostHogServerEvent("job_found", {
          userId: input.userId,
          source: "search",
          matchScore: match.matchScore,
        });
        await logAgentMessage(insforge, {
          runId,
          userId: input.userId,
          jobId,
          message: `Saved ${job.title} at ${job.company} with a ${match.matchScore}% match.`,
          level: "success",
        });

        return { status: "saved", matchScore: match.matchScore };
      } catch (error) {
        await logAgentMessage(insforge, {
          runId,
          userId: input.userId,
          message: `Skipped ${job.title} at ${job.company}: ${errorMessage(error)}`,
          level: "error",
        });
        return { status: "failed" };
      }
    },
  );

  const savedResults = processingResults.filter(
    (result): result is Extract<ProcessingResult, { status: "saved" }> =>
      result.status === "saved",
  );
  const savedCount = savedResults.length;
  const failedCount = processingResults.length - savedCount;
  const strongMatchCount = savedResults.filter(
    (result) => result.matchScore >= MATCH_THRESHOLD,
  ).length;
  const runStatus =
    newJobs.length > 0 && savedCount === 0 ? "failed" : "completed";

  await finishRun(
    insforge,
    runId,
    input.userId,
    runStatus,
    savedCount,
  );

  const data: FindJobsData = {
    runId,
    country,
    discoveredCount: discoveredJobs.length,
    savedCount,
    strongMatchCount,
    skippedDuplicateCount,
    failedCount,
  };

  if (runStatus === "failed") {
    return {
      success: false,
      data,
      error: "Jobs were found, but none could be scored and saved.",
    };
  }

  return { success: true, data };
}
