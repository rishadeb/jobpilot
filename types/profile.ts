export type ExperienceLevel = "junior" | "mid" | "senior" | "lead";

export type RemotePreference = "remote" | "onsite" | "hybrid" | "any";

export type CoverLetterTone = "formal" | "casual" | "enthusiastic";

export type WorkAuthorization =
  | "citizen"
  | "permanent_resident"
  | "visa_required";

export type WorkExperience = {
  id: string;
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string;
};

export type Education = {
  degree: string;
  fieldOfStudy: string;
  institution: string;
  graduationYear: string;
};

export type ProfileValues = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  currentTitle: string;
  experienceLevel: ExperienceLevel | "";
  yearsExperience: number | null;
  skills: string[];
  industries: string[];
  workExperience: WorkExperience[];
  education: Education;
  jobTitlesSeeking: string[];
  remotePreference: RemotePreference | "";
  preferredLocations: string[];
  salaryExpectation: string;
  coverLetterTone: CoverLetterTone | "";
  linkedinUrl: string;
  portfolioUrl: string;
  workAuthorization: WorkAuthorization | "";
  resumePdfUrl: string;
  resumePdfKey: string;
  isComplete: boolean;
};

export type ProfileCompletion = {
  percentage: number;
  missingFields: string[];
  isComplete: boolean;
};

export type ProfileActionResult = {
  success: boolean;
  error?: string;
  completion?: ProfileCompletion;
};

export type ResumeUploadResult = {
  success: boolean;
  error?: string;
  data?: {
    key: string;
    url: string;
  };
};

export type ExtractedProfile = {
  fullName: string;
  phone: string;
  location: string;
  currentTitle: string;
  experienceLevel: ExperienceLevel | "";
  yearsExperience: number | null;
  skills: string[];
  industries: string[];
  workExperience: WorkExperience[];
  education: Education;
  jobTitlesSeeking: string[];
  linkedinUrl: string;
  portfolioUrl: string;
};

export type ExtractResult = {
  success: boolean;
  error?: string;
  data?: ExtractedProfile;
};

export type GenerateResumeResult = {
  success: boolean;
  error?: string;
  data?: {
    key: string;
    url: string;
  };
};
