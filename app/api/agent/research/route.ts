import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import {
  researchCompany,
  type ResearchJob,
} from "@/agent/research";
import { createInsforgeServer } from "@/lib/insforge-server";
import { capturePostHogServerEvent } from "@/lib/posthog-server";
import {
  calculateProfileCompletion,
  normalizeProfileRecord,
} from "@/lib/profile-utils";
import type {
  ResearchCompanyRequest,
  ResearchCompanyResult,
} from "@/types/jobs";

export const runtime = "nodejs";

const jobIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type DbResearchJob = {
  about_company: string | null;
  about_role: string | null;
  benefits: string[] | null;
  company: string;
  external_apply_url: string | null;
  id: string;
  matched_skills: string[] | null;
  missing_skills: string[] | null;
  nice_to_have: string[] | null;
  requirements: string[] | null;
  responsibilities: string[] | null;
  source_url: string | null;
  title: string;
};

function jsonResponse(
  body: ResearchCompanyResult,
  status: number = 200,
): NextResponse<ResearchCompanyResult> {
  return NextResponse.json(body, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function hasNullableString(value: unknown): boolean {
  return typeof value === "string" || value === null;
}

function parseRequestBody(value: unknown): ResearchCompanyRequest | null {
  if (!isRecord(value)) {
    return null;
  }

  const jobId = typeof value.jobId === "string" ? value.jobId.trim() : "";

  if (!jobIdPattern.test(jobId)) {
    return null;
  }

  return { jobId };
}

function isDbResearchJob(value: unknown): value is DbResearchJob {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.company === "string" &&
    hasNullableString(value.source_url) &&
    hasNullableString(value.external_apply_url) &&
    hasNullableString(value.about_role) &&
    hasNullableString(value.about_company) &&
    (isStringArray(value.responsibilities) || value.responsibilities === null) &&
    (isStringArray(value.requirements) || value.requirements === null) &&
    (isStringArray(value.nice_to_have) || value.nice_to_have === null) &&
    (isStringArray(value.benefits) || value.benefits === null) &&
    (isStringArray(value.matched_skills) || value.matched_skills === null) &&
    (isStringArray(value.missing_skills) || value.missing_skills === null)
  );
}

function mapResearchJob(value: DbResearchJob): ResearchJob {
  return {
    aboutCompany: value.about_company,
    aboutRole: value.about_role,
    benefits: value.benefits ?? [],
    company: value.company,
    externalApplyUrl: value.external_apply_url,
    id: value.id,
    matchedSkills: value.matched_skills ?? [],
    missingSkills: value.missing_skills ?? [],
    niceToHave: value.nice_to_have ?? [],
    requirements: value.requirements ?? [],
    responsibilities: value.responsibilities ?? [],
    sourceUrl: value.source_url,
    title: value.title,
  };
}

export async function POST(
  request: Request,
): Promise<NextResponse<ResearchCompanyResult>> {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(
        { success: false, error: "Choose a valid saved job to research." },
        400,
      );
    }

    const input = parseRequestBody(body);
    if (!input) {
      return jsonResponse(
        { success: false, error: "Choose a valid saved job to research." },
        400,
      );
    }

    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();
    const user = authData.user;

    if (authError || !user) {
      return jsonResponse(
        { success: false, error: "Please sign in again to research jobs." },
        401,
      );
    }

    const { data: rawJob, error: jobError } = await insforge.database
      .from("jobs")
      .select(
        "id, source_url, external_apply_url, title, company, about_role, responsibilities, requirements, nice_to_have, benefits, about_company, matched_skills, missing_skills",
      )
      .eq("id", input.jobId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (jobError) {
      console.error("[api/agent/research/job]", jobError);
      return jsonResponse(
        { success: false, error: "Could not load this saved job." },
        500,
      );
    }

    if (!isDbResearchJob(rawJob)) {
      return jsonResponse(
        { success: false, error: "Could not find this saved job." },
        404,
      );
    }

    const { data: profileRecord, error: profileError } =
      await insforge.database
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      console.error("[api/agent/research/profile]", profileError);
      return jsonResponse(
        { success: false, error: "Could not load your saved profile." },
        500,
      );
    }

    if (!profileRecord) {
      return jsonResponse(
        {
          success: false,
          error: "Complete and save your profile before researching companies.",
        },
        422,
      );
    }

    const profile = normalizeProfileRecord(
      profileRecord,
      user.email,
      user.profile?.name,
    );
    const completion = calculateProfileCompletion(profile);

    if (!completion.isComplete) {
      return jsonResponse(
        {
          success: false,
          error: "Complete and save your profile before researching companies.",
        },
        422,
      );
    }

    const result = await researchCompany(insforge, {
      job: mapResearchJob(rawJob),
      profile,
      userId: user.id,
    });

    if (result.success) {
      await capturePostHogServerEvent("company_researched", {
        userId: user.id,
        jobId: input.jobId,
        company: rawJob.company,
      });
      revalidatePath(`/find-jobs/${input.jobId}`);
    }

    return jsonResponse(result, result.success ? 200 : 502);
  } catch (error) {
    console.error("[api/agent/research]", error);
    return jsonResponse(
      {
        success: false,
        error: "Could not complete company research. Please try again.",
      },
      500,
    );
  }
}
