import { NextResponse } from "next/server";

import { createInsforgeServer } from "@/lib/insforge-server";
import type { ResumeUploadResult } from "@/types/profile";

const maximumResumeSize = 5 * 1024 * 1024;

function jsonResponse(
  body: ResumeUploadResult,
  status: number = 200,
): NextResponse<ResumeUploadResult> {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();
    const user = authData.user;

    if (authError || !user) {
      return jsonResponse(
        { success: false, error: "Please sign in again to upload." },
        401,
      );
    }

    const formData = await request.formData();
    const resume = formData.get("resume");

    if (!(resume instanceof File)) {
      return jsonResponse(
        { success: false, error: "Select a PDF resume to upload." },
        400,
      );
    }

    if (resume.type !== "application/pdf") {
      return jsonResponse(
        { success: false, error: "Resume must be a PDF file." },
        400,
      );
    }

    if (resume.size === 0 || resume.size > maximumResumeSize) {
      return jsonResponse(
        {
          success: false,
          error: "Resume must be a non-empty PDF no larger than 5MB.",
        },
        400,
      );
    }

    const { data: currentProfile, error: profileError } =
      await insforge.database
        .from("profiles")
        .select("resume_pdf_key")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      console.error("[api/resume/upload/read]", profileError);
      return jsonResponse(
        { success: false, error: "Could not prepare the resume upload." },
        500,
      );
    }

    const previousKey =
      typeof currentProfile?.resume_pdf_key === "string"
        ? currentProfile.resume_pdf_key
        : "";
    const targetKey = `${user.id}/resume.pdf`;

    const { data: uploadData, error: uploadError } = await insforge.storage
      .from("resumes")
      .upload(targetKey, resume);

    if (uploadError || !uploadData) {
      console.error("[api/resume/upload/storage]", uploadError);
      return jsonResponse(
        { success: false, error: "Could not upload your resume." },
        500,
      );
    }

    const { data: updatedProfile, error: updateError } =
      await insforge.database
      .from("profiles")
      .upsert(
        {
          id: user.id,
          email: user.email,
          resume_pdf_url: uploadData.url,
          resume_pdf_key: uploadData.key,
        },
        { onConflict: "id" },
      )
      .select("id")
      .maybeSingle();

    if (updateError || !updatedProfile) {
      console.error("[api/resume/upload/update]", updateError);
      const { error: cleanupError } = await insforge.storage
        .from("resumes")
        .remove(uploadData.key);

      if (cleanupError) {
        console.error("[api/resume/upload/cleanup]", cleanupError);
      }

      return jsonResponse(
        { success: false, error: "Could not save the uploaded resume." },
        500,
      );
    }

    if (previousKey && previousKey !== uploadData.key) {
      const { error: removeError } = await insforge.storage
        .from("resumes")
        .remove(previousKey);

      if (removeError) {
        console.error("[api/resume/upload/remove-previous]", removeError);
      }
    }

    return jsonResponse({
      success: true,
      data: { key: uploadData.key, url: uploadData.url },
    });
  } catch (error) {
    console.error("[api/resume/upload]", error);
    return jsonResponse(
      { success: false, error: "Could not upload your resume." },
      500,
    );
  }
}
