import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CompanyResearch } from "@/components/job-details/CompanyResearch";
import { JobActions } from "@/components/job-details/JobActions";
import {
  JobDescription,
  type JobDescriptionSection,
} from "@/components/job-details/JobDescription";
import { JobDetailsIcon } from "@/components/job-details/JobDetailsIcon";
import { JobInfo } from "@/components/job-details/JobInfo";
import { MatchScore } from "@/components/job-details/MatchScore";
import { createInsforgeServer } from "@/lib/insforge-server";
import type { CompanyResearchDossier } from "@/types/jobs";

type JobDetailsPageProps = {
  params: Promise<{ id: string }>;
};

type DbJobDetails = {
  about_company: string | null;
  about_role: string | null;
  benefits: string[] | null;
  company: string;
  company_research: unknown;
  external_apply_url: string | null;
  found_at: string;
  id: string;
  job_type: string | null;
  location: string;
  match_reason: string | null;
  match_score: number;
  matched_skills: string[] | null;
  missing_skills: string[] | null;
  nice_to_have: string[] | null;
  requirements: string[] | null;
  responsibilities: string[] | null;
  salary: string | null;
  source_url: string | null;
  title: string;
};

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function hasNullableString(value: unknown): boolean {
  return typeof value === "string" || value === null;
}

function isDbJobDetails(value: unknown): value is DbJobDetails {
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
    "location" in value &&
    typeof value.location === "string" &&
    "salary" in value &&
    hasNullableString(value.salary) &&
    "job_type" in value &&
    hasNullableString(value.job_type) &&
    "found_at" in value &&
    typeof value.found_at === "string" &&
    "about_role" in value &&
    hasNullableString(value.about_role) &&
    "about_company" in value &&
    hasNullableString(value.about_company) &&
    "match_score" in value &&
    typeof value.match_score === "number" &&
    "match_reason" in value &&
    hasNullableString(value.match_reason) &&
    "matched_skills" in value &&
    (isStringArray(value.matched_skills) || value.matched_skills === null) &&
    "missing_skills" in value &&
    (isStringArray(value.missing_skills) || value.missing_skills === null) &&
    "responsibilities" in value &&
    (isStringArray(value.responsibilities) || value.responsibilities === null) &&
    "requirements" in value &&
    (isStringArray(value.requirements) || value.requirements === null) &&
    "nice_to_have" in value &&
    (isStringArray(value.nice_to_have) || value.nice_to_have === null) &&
    "benefits" in value &&
    (isStringArray(value.benefits) || value.benefits === null) &&
    "source_url" in value &&
    hasNullableString(value.source_url) &&
    "external_apply_url" in value &&
    hasNullableString(value.external_apply_url) &&
    "company_research" in value
  );
}

function relativeDate(dateStr: string): string {
  const timestamp = new Date(dateStr).getTime();

  if (!Number.isFinite(timestamp)) {
    return "Recently";
  }

  const diffMs = Date.now() - timestamp;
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

function formatJobType(jobType: string | null): string {
  const normalized = jobType?.trim().toLowerCase();

  if (!normalized) {
    return "";
  }

  if (normalized === "fulltime" || normalized === "full_time") {
    return "Full-time";
  }

  if (normalized === "parttime" || normalized === "part_time") {
    return "Part-time";
  }

  return normalized
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

type JobDescriptionContent = {
  isProviderPreview: boolean;
  sections: JobDescriptionSection[];
};

function hasTerminalEllipsis(value: string): boolean {
  return /(?:\.\.\.|…)$/u.test(value.trim());
}

function addListSection(
  sections: JobDescriptionSection[],
  title: string,
  items: string[] | null,
): void {
  if (items && items.length > 0) {
    sections.push({ title, items });
  }
}

function descriptionForJob(job: DbJobDetails): JobDescriptionContent {
  const sections: JobDescriptionSection[] = [];
  const aboutRole = job.about_role?.trim() ?? "";
  const isProviderPreview = aboutRole ? hasTerminalEllipsis(aboutRole) : false;

  if (aboutRole) {
    sections.push({
      title: isProviderPreview ? "Role Preview" : "About the Role",
      text: aboutRole,
    });
  }

  addListSection(sections, "Responsibilities", job.responsibilities);
  addListSection(sections, "Requirements", job.requirements);
  addListSection(sections, "Nice to Have", job.nice_to_have);
  addListSection(sections, "Benefits", job.benefits);

  if (job.about_company?.trim()) {
    sections.push({
      title: "About the Company",
      text: job.about_company.trim(),
    });
  }

  if (sections.length === 0) {
    sections.push({
      title: "Description",
      text: "No job description saved for this listing.",
    });
  }

  return { isProviderPreview, sections };
}

function stringField(value: unknown, key: string): string | null {
  if (!value || typeof value !== "object" || !(key in value)) {
    return null;
  }

  // JSONB fields arrive as unknown; after the object and key checks, indexing is the narrowest safe way to validate each field.
  const field = (value as Record<string, unknown>)[key];
  return typeof field === "string" && field.trim() ? field : null;
}

function stringArrayField(value: unknown, key: string): string[] {
  if (!value || typeof value !== "object" || !(key in value)) {
    return [];
  }

  // JSONB fields arrive as unknown; after the object and key checks, indexing is the narrowest safe way to validate each field.
  const field = (value as Record<string, unknown>)[key];
  return isStringArray(field)
    ? field.filter((item) => item.trim().length > 0)
    : [];
}

function parseCompanyResearch(value: unknown): CompanyResearchDossier | null {
  const companyOverview = stringField(value, "companyOverview");
  const whyThisRole = stringField(value, "whyThisRole");

  if (!companyOverview || !whyThisRole) {
    return null;
  }

  return {
    companyOverview,
    culture: stringArrayField(value, "culture"),
    gapsToAddress: stringArrayField(value, "gapsToAddress"),
    interviewPrep: stringArrayField(value, "interviewPrep"),
    smartQuestions: stringArrayField(value, "smartQuestions"),
    sources: stringArrayField(value, "sources"),
    techStack: stringArrayField(value, "techStack"),
    whyThisRole,
    yourEdge: stringArrayField(value, "yourEdge"),
  };
}

export default async function JobDetailsPage({
  params,
}: JobDetailsPageProps): Promise<React.ReactNode> {
  const { id } = await params;
  const insforge = await createInsforgeServer();
  const { data: authData, error: authError } =
    await insforge.auth.getCurrentUser();
  const user = authData.user;

  if (authError || !user) {
    redirect("/login");
  }

  const { data: rawJob, error: jobError } = await insforge.database
    .from("jobs")
    .select(
      "id, source_url, external_apply_url, title, company, location, salary, job_type, about_role, responsibilities, requirements, nice_to_have, benefits, about_company, match_score, match_reason, matched_skills, missing_skills, company_research, found_at",
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (jobError) {
    console.error("[find-jobs/[id]/page]", jobError);
    notFound();
  }

  if (!isDbJobDetails(rawJob)) {
    notFound();
  }

  const jobPostUrl = rawJob.external_apply_url ?? rawJob.source_url;
  const description = descriptionForJob(rawJob);
  const research = parseCompanyResearch(rawJob.company_research);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 sm:py-10 lg:px-12">
      <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6">
        <Link
          href="/find-jobs"
          prefetch={false}
          className="inline-flex w-fit items-center gap-2 text-base font-semibold text-text-secondary transition-colors hover:text-accent"
        >
          <JobDetailsIcon name="chevron-left" className="size-4" />
          Back to Jobs
        </Link>

        <JobInfo
          company={rawJob.company}
          dateFound={relativeDate(rawJob.found_at)}
          jobPostUrl={jobPostUrl}
          jobType={formatJobType(rawJob.job_type)}
          location={rawJob.location || "Not listed"}
          matchScore={rawJob.match_score}
          salary={rawJob.salary ?? "Not listed"}
          title={rawJob.title}
        />

        <MatchScore
          matchedSkills={rawJob.matched_skills ?? []}
          matchReason={
            rawJob.match_reason ??
            "No AI match reasoning was saved for this listing."
          }
          missingSkills={rawJob.missing_skills ?? []}
        />

        <JobDescription
          fullDescriptionUrl={jobPostUrl}
          isProviderPreview={description.isProviderPreview}
          sections={description.sections}
        />

        <CompanyResearch
          company={rawJob.company}
          jobId={rawJob.id}
          research={research}
        />

        <JobActions applyUrl={jobPostUrl} company={rawJob.company} />
      </div>
    </main>
  );
}
