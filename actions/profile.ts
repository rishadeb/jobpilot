"use server";

import { revalidatePath } from "next/cache";

import { createInsforgeServer } from "@/lib/insforge-server";
import {
  calculateProfileCompletion,
  profileFromFormData,
} from "@/lib/profile-utils";
import { capturePostHogServerEvent } from "@/lib/posthog-server";
import type { ProfileActionResult } from "@/types/profile";

export async function saveProfile(
  formData: FormData,
): Promise<ProfileActionResult> {
  try {
    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();
    const user = authData.user;

    if (authError || !user) {
      return { success: false, error: "Please sign in again to save." };
    }

    const profile = profileFromFormData(formData, user.email);

    if (!profile) {
      return {
        success: false,
        error: "Some profile fields contain invalid values.",
      };
    }

    const completion = calculateProfileCompletion(profile);
    const { data: existingProfile, error: existingError } =
      await insforge.database
        .from("profiles")
        .select("is_complete")
        .eq("id", user.id)
        .maybeSingle();

    if (existingError) {
      console.error("[actions/profile/read]", existingError);
      return { success: false, error: "Could not load your profile." };
    }

    const { error: saveError } = await insforge.database
      .from("profiles")
      .upsert(
        {
          id: user.id,
          full_name: profile.fullName || null,
          email: user.email,
          phone: profile.phone || null,
          location: profile.location || null,
          current_title: profile.currentTitle || null,
          experience_level: profile.experienceLevel || null,
          years_experience: profile.yearsExperience,
          skills: profile.skills,
          industries: profile.industries,
          work_experience: profile.workExperience,
          education: profile.education,
          job_titles_seeking: profile.jobTitlesSeeking,
          remote_preference: profile.remotePreference || null,
          preferred_locations: profile.preferredLocations,
          salary_expectation: profile.salaryExpectation || null,
          cover_letter_tone: profile.coverLetterTone || null,
          linkedin_url: profile.linkedinUrl || null,
          portfolio_url: profile.portfolioUrl || null,
          work_authorization: profile.workAuthorization || null,
          is_complete: completion.isComplete,
        },
        { onConflict: "id" },
      );

    if (saveError) {
      console.error("[actions/profile/save]", saveError);
      return { success: false, error: "Could not save your profile." };
    }

    if (
      completion.isComplete &&
      existingProfile?.is_complete !== true
    ) {
      await capturePostHogServerEvent("profile_completed", {
        userId: user.id,
      });
    }

    revalidatePath("/profile");
    return { success: true, completion };
  } catch (error) {
    console.error("[actions/profile]", error);
    return { success: false, error: "Could not save your profile." };
  }
}
