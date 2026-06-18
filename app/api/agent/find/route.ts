import { NextResponse } from "next/server";

import { discoverJobs } from "@/agent/adzuna";
import { createInsforgeServer } from "@/lib/insforge-server";
import { normalizeProfileRecord } from "@/lib/profile-utils";
import type {
  FindJobsRequest,
  FindJobsResult,
} from "@/types/jobs";

const maximumJobTitleLength = 120;
const maximumLocationLength = 120;

function jsonResponse(
  body: FindJobsResult,
  status: number = 200,
): NextResponse<FindJobsResult> {
  return NextResponse.json(body, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRequestBody(value: unknown): FindJobsRequest | null {
  if (!isRecord(value)) {
    return null;
  }

  const jobTitle =
    typeof value.jobTitle === "string" ? value.jobTitle.trim() : "";
  const location =
    typeof value.location === "string" ? value.location.trim() : "";

  if (
    !jobTitle ||
    jobTitle.length > maximumJobTitleLength ||
    location.length > maximumLocationLength
  ) {
    return null;
  }

  return { jobTitle, location };
}

export async function POST(
  request: Request,
): Promise<NextResponse<FindJobsResult>> {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(
        {
          success: false,
          error: "Enter a valid job title and location.",
        },
        400,
      );
    }

    const input = parseRequestBody(body);
    if (!input) {
      return jsonResponse(
        {
          success: false,
          error:
            "Enter a job title up to 120 characters and a location up to 120 characters.",
        },
        400,
      );
    }

    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();
    const user = authData.user;

    if (authError || !user) {
      return jsonResponse(
        {
          success: false,
          error: "Please sign in again to find jobs.",
        },
        401,
      );
    }

    const { data: profileRecord, error: profileError } =
      await insforge.database
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      console.error("[api/agent/find/profile]", profileError);
      return jsonResponse(
        {
          success: false,
          error: "Could not load your saved profile.",
        },
        500,
      );
    }

    if (!profileRecord) {
      return jsonResponse(
        {
          success: false,
          error: "Complete and save your profile before finding jobs.",
        },
        422,
      );
    }

    const profile = normalizeProfileRecord(
      profileRecord,
      user.email,
      user.profile?.name,
    );

    if (!profile.isComplete) {
      return jsonResponse(
        {
          success: false,
          error: "Complete and save your profile before finding jobs.",
        },
        422,
      );
    }

    const result = await discoverJobs(insforge, {
      ...input,
      userId: user.id,
      profile,
    });

    return jsonResponse(result, result.success ? 200 : 502);
  } catch (error) {
    console.error("[api/agent/find]", error);
    return jsonResponse(
      {
        success: false,
        error: "Could not complete the job search. Please try again.",
      },
      500,
    );
  }
}
