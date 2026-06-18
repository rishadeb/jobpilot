import {
  GoogleGenerativeAI,
  SchemaType,
} from "@google/generative-ai";
import type { ResponseSchema } from "@google/generative-ai";

import type { AdzunaJob, JobMatch } from "@/types/jobs";
import type { ProfileValues } from "@/types/profile";

const matchResponseSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    matchScore: {
      type: SchemaType.INTEGER,
      description: "Whole number from 0 to 100.",
    },
    matchReason: {
      type: SchemaType.STRING,
      description: "One concise paragraph explaining the score.",
    },
    matchedSkills: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    missingSkills: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
  },
  required: [
    "matchScore",
    "matchReason",
    "matchedSkills",
    "missingSkills",
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringArray(value: unknown): string[] | null {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    return null;
  }

  return [...new Set(value.map((item) => item.trim()).filter(Boolean))];
}

export function validateJobMatch(value: unknown): JobMatch | null {
  if (!isRecord(value)) {
    return null;
  }

  const matchedSkills = stringArray(value.matchedSkills);
  const missingSkills = stringArray(value.missingSkills);
  const matchReason =
    typeof value.matchReason === "string"
      ? value.matchReason.trim()
      : "";

  if (
    !Number.isInteger(value.matchScore) ||
    typeof value.matchScore !== "number" ||
    value.matchScore < 0 ||
    value.matchScore > 100 ||
    !matchReason ||
    !matchedSkills ||
    !missingSkills
  ) {
    return null;
  }

  return {
    matchScore: value.matchScore,
    matchReason,
    matchedSkills,
    missingSkills,
  };
}

export async function scoreJobMatch(
  job: AdzunaJob,
  profile: ProfileValues,
): Promise<JobMatch> {
  const apiKey = process.env.GEMINI_KEY;
  if (!apiKey) {
    throw new Error("Gemini is not configured.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: matchResponseSchema,
      temperature: 0.2,
      maxOutputTokens: 500,
    },
  });

  const prompt = `Score this job against the candidate's saved profile.

Return only the requested JSON. Base the score on demonstrated skills, role
seniority, relevant experience, location/remote preference, and adjacent
transferable experience. Do not invent requirements that are absent from the
job description. Keep the reason concise and specific.

JOB:
${JSON.stringify({
  title: job.title,
  company: job.company,
  location: job.location,
  description: job.description,
  contractType: job.contractType,
  contractTime: job.contractTime,
})}

CANDIDATE:
${JSON.stringify({
  currentTitle: profile.currentTitle,
  experienceLevel: profile.experienceLevel,
  yearsExperience: profile.yearsExperience,
  skills: profile.skills,
  industries: profile.industries,
  workExperience: profile.workExperience,
  education: profile.education,
  jobTitlesSeeking: profile.jobTitlesSeeking,
  remotePreference: profile.remotePreference,
  preferredLocations: profile.preferredLocations,
  workAuthorization: profile.workAuthorization,
})}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text().trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(responseText);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  const match = validateJobMatch(parsed);
  if (!match) {
    throw new Error("Gemini returned an invalid match score.");
  }

  return match;
}
