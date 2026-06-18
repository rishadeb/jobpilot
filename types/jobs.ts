import type { ProfileValues } from "@/types/profile";

export type AdzunaCountry = "us" | "gb" | "ca" | "au";

export type AdzunaJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  redirectUrl: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryIsPredicted: boolean;
  contractType: string;
  contractTime: string;
  createdAt: string;
};

export type JobMatch = {
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

export type FindJobsRequest = {
  jobTitle: string;
  location: string;
};

export type FindJobsData = {
  runId: string;
  country: AdzunaCountry;
  discoveredCount: number;
  savedCount: number;
  strongMatchCount: number;
  skippedDuplicateCount: number;
  failedCount: number;
};

export type FindJobsResult = {
  success: boolean;
  data?: FindJobsData;
  error?: string;
};

export type DiscoverJobsInput = FindJobsRequest & {
  userId: string;
  profile: ProfileValues;
};

export type CompanyResearchDossier = {
  companyOverview: string;
  culture: string[];
  gapsToAddress: string[];
  interviewPrep: string[];
  smartQuestions: string[];
  sources: string[];
  techStack: string[];
  whyThisRole: string;
  yourEdge: string[];
};

export type ResearchCompanyRequest = {
  jobId: string;
};

export type ResearchCompanyResult = {
  success: boolean;
  data?: CompanyResearchDossier;
  error?: string;
};
