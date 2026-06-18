"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ProfileCompletionBanner } from "@/components/profile/ProfileCompletionBanner";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ResumePanel } from "@/components/profile/ResumePanel";
import type {
  ExtractResult,
  GenerateResumeResult,
  ProfileCompletion,
  ProfileValues,
  ResumeUploadResult,
} from "@/types/profile";

type ProfileEditorProps = {
  initialProfile: ProfileValues;
  initialCompletion: ProfileCompletion;
};

function mergeExtracted(
  current: ProfileValues,
  extracted: NonNullable<ExtractResult["data"]>,
): ProfileValues {
  return {
    ...current,
    fullName: extracted.fullName || current.fullName,
    phone: extracted.phone || current.phone,
    location: extracted.location || current.location,
    currentTitle: extracted.currentTitle || current.currentTitle,
    experienceLevel: extracted.experienceLevel || current.experienceLevel,
    yearsExperience: extracted.yearsExperience ?? current.yearsExperience,
    skills: extracted.skills.length > 0 ? extracted.skills : current.skills,
    industries:
      extracted.industries.length > 0
        ? extracted.industries
        : current.industries,
    workExperience:
      extracted.workExperience.length > 0
        ? extracted.workExperience.map((role, index) => ({
            ...role,
            id: `${role.company || "role"}-${role.title || "untitled"}-${index + 1}`,
          }))
        : current.workExperience,
    education: {
      degree: extracted.education.degree || current.education.degree,
      fieldOfStudy:
        extracted.education.fieldOfStudy || current.education.fieldOfStudy,
      institution:
        extracted.education.institution || current.education.institution,
      graduationYear:
        extracted.education.graduationYear ||
        current.education.graduationYear,
    },
    jobTitlesSeeking:
      extracted.jobTitlesSeeking.length > 0
        ? extracted.jobTitlesSeeking
        : current.jobTitlesSeeking,
    linkedinUrl: extracted.linkedinUrl || current.linkedinUrl,
    portfolioUrl: extracted.portfolioUrl || current.portfolioUrl,
  };
}

export function ProfileEditor({
  initialProfile,
  initialCompletion,
}: ProfileEditorProps) {
  const router = useRouter();
  const [completion, setCompletion] = useState(initialCompletion);
  const [profile, setProfile] = useState(initialProfile);
  const [profileVersion, setProfileVersion] = useState(0);
  const [hasResume, setHasResume] = useState(
    Boolean(initialProfile.resumePdfKey),
  );
  const [resumeStatus, setResumeStatus] = useState<
    "idle" | "uploading" | "success" | "error"
  >("idle");
  const [resumeMessage, setResumeMessage] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [extractStatus, setExtractStatus] = useState<
    "idle" | "extracting" | "success" | "error"
  >("idle");
  const [extractMessage, setExtractMessage] = useState("");
  const [generateStatus, setGenerateStatus] = useState<
    "idle" | "generating" | "success" | "error"
  >("idle");
  const [generateMessage, setGenerateMessage] = useState("");

  async function handleResumeSelect(file: File): Promise<void> {
    setResumeName(file.name);
    setResumeStatus("uploading");
    setResumeMessage("Uploading resume...");

    const formData = new FormData();
    formData.set("resume", file);

    try {
      const response = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });
      const result: unknown = await response.json();
      const uploadResult: ResumeUploadResult =
        typeof result === "object" &&
        result !== null &&
        "success" in result &&
        typeof result.success === "boolean"
          ? {
              success: result.success,
              error:
                "error" in result && typeof result.error === "string"
                  ? result.error
                  : undefined,
            }
          : { success: false, error: "Could not upload your resume." };

      if (!response.ok || !uploadResult.success) {
        setResumeStatus("error");
        setResumeMessage(
          uploadResult.error ?? "Could not upload your resume.",
        );
        return;
      }

      setHasResume(true);
      setResumeStatus("success");
      setResumeMessage("Resume uploaded successfully.");
      router.refresh();
    } catch (error) {
      console.error("[profile/resume-upload]", error);
      setResumeStatus("error");
      setResumeMessage("Could not upload your resume.");
    }
  }

  async function handleExtract(): Promise<void> {
    setExtractStatus("extracting");
    setExtractMessage("Reading resume with AI...");

    try {
      const response = await fetch("/api/resume/extract", {
        method: "POST",
      });
      const result: unknown = await response.json();
      const extractResult: ExtractResult =
        typeof result === "object" &&
        result !== null &&
        "success" in result &&
        typeof result.success === "boolean"
          ? {
              success: result.success,
              error:
                "error" in result && typeof result.error === "string"
                  ? result.error
                  : undefined,
              data:
                "data" in result && typeof result.data === "object"
                  ? (result.data as ExtractResult["data"])
                  : undefined,
            }
          : { success: false, error: "Could not extract profile data." };

      if (!response.ok || !extractResult.success) {
        setExtractStatus("error");
        setExtractMessage(
          extractResult.error ?? "Could not extract profile data.",
        );
        return;
      }

      if (extractResult.data) {
        setProfile((current) => mergeExtracted(current, extractResult.data!));
        setProfileVersion((v) => v + 1);
      }

      setExtractStatus("success");
      setExtractMessage("Profile data extracted. Review and save below.");
    } catch (error) {
      console.error("[profile/extract]", error);
      setExtractStatus("error");
      setExtractMessage("Could not extract profile data.");
    }
  }

  async function handleGenerate(): Promise<void> {
    setGenerateStatus("generating");
    setGenerateMessage("Creating your one-page resume...");

    try {
      const response = await fetch("/api/resume/generate", {
        method: "POST",
      });
      const result: unknown = await response.json();
      const generateResult: GenerateResumeResult =
        typeof result === "object" &&
        result !== null &&
        "success" in result &&
        typeof result.success === "boolean"
          ? {
              success: result.success,
              error:
                "error" in result && typeof result.error === "string"
                  ? result.error
                  : undefined,
              data:
                "data" in result && typeof result.data === "object"
                  ? (result.data as GenerateResumeResult["data"])
                  : undefined,
            }
          : { success: false, error: "Could not generate your resume." };

      if (!response.ok || !generateResult.success) {
        setGenerateStatus("error");
        setGenerateMessage(
          generateResult.error ?? "Could not generate your resume.",
        );
        return;
      }

      setHasResume(true);
      setResumeName("");
      setGenerateStatus("success");
      setGenerateMessage(
        "Resume generated successfully. Preview or download it above.",
      );
      router.refresh();
    } catch (error) {
      console.error("[profile/generate]", error);
      setGenerateStatus("error");
      setGenerateMessage("Could not generate your resume.");
    }
  }

  return (
    <>
      <ProfileCompletionBanner completion={completion} />
      <ResumePanel
        hasResume={hasResume}
        fileName={resumeName}
        status={resumeStatus}
        message={resumeMessage}
        onFileSelect={handleResumeSelect}
        extractStatus={extractStatus}
        extractMessage={extractMessage}
        onExtract={handleExtract}
        generateStatus={generateStatus}
        generateMessage={generateMessage}
        onGenerate={handleGenerate}
      />
      <ProfileForm
        key={profileVersion}
        profile={profile}
        onCompletionChange={setCompletion}
      />
    </>
  );
}
