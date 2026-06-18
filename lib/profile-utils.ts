import type {
  CoverLetterTone,
  Education,
  ExperienceLevel,
  ProfileCompletion,
  ProfileValues,
  RemotePreference,
  WorkAuthorization,
  WorkExperience,
} from "@/types/profile";

const experienceLevels: ExperienceLevel[] = [
  "junior",
  "mid",
  "senior",
  "lead",
];
const remotePreferences: RemotePreference[] = [
  "remote",
  "onsite",
  "hybrid",
  "any",
];
const coverLetterTones: CoverLetterTone[] = [
  "formal",
  "casual",
  "enthusiastic",
];
const workAuthorizations: WorkAuthorization[] = [
  "citizen",
  "permanent_resident",
  "visa_required",
];

const emptyEducation: Education = {
  degree: "",
  fieldOfStudy: "",
  institution: "",
  graduationYear: "",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function enumValue<T extends string>(
  value: unknown,
  allowedValues: readonly T[],
): T | "" {
  return typeof value === "string" && allowedValues.includes(value as T)
    ? (value as T)
    : "";
}

function normalizeEducation(value: unknown): Education {
  if (!isRecord(value)) {
    return emptyEducation;
  }

  return {
    degree: stringValue(value.degree),
    fieldOfStudy: stringValue(value.fieldOfStudy),
    institution: stringValue(value.institution),
    graduationYear: stringValue(value.graduationYear),
  };
}

function normalizeWorkExperience(value: unknown): WorkExperience[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.slice(0, 3).flatMap((item, index) => {
    if (!isRecord(item)) {
      return [];
    }

    return [
      {
        id: stringValue(item.id) || `role-${index + 1}`,
        company: stringValue(item.company),
        title: stringValue(item.title),
        startDate: stringValue(item.startDate),
        endDate: stringValue(item.endDate),
        isCurrent: item.isCurrent === true,
        responsibilities: stringValue(item.responsibilities),
      },
    ];
  });
}

export function createEmptyProfile(
  email: string,
  fullName: string = "",
): ProfileValues {
  return {
    fullName,
    email,
    phone: "",
    location: "",
    currentTitle: "",
    experienceLevel: "",
    yearsExperience: null,
    skills: [],
    industries: [],
    workExperience: [],
    education: emptyEducation,
    jobTitlesSeeking: [],
    remotePreference: "",
    preferredLocations: [],
    salaryExpectation: "",
    coverLetterTone: "formal",
    linkedinUrl: "",
    portfolioUrl: "",
    workAuthorization: "",
    resumePdfUrl: "",
    resumePdfKey: "",
    isComplete: false,
  };
}

export function normalizeProfileRecord(
  value: unknown,
  authEmail: string,
  authName: string = "",
): ProfileValues {
  const fallback = createEmptyProfile(authEmail, authName);

  if (!isRecord(value)) {
    return fallback;
  }

  const yearsExperience =
    typeof value.years_experience === "number" &&
    Number.isInteger(value.years_experience) &&
    value.years_experience >= 0
      ? value.years_experience
      : null;

  return {
    fullName: stringValue(value.full_name) || authName,
    email: stringValue(value.email) || authEmail,
    phone: stringValue(value.phone),
    location: stringValue(value.location),
    currentTitle: stringValue(value.current_title),
    experienceLevel: enumValue(
      value.experience_level,
      experienceLevels,
    ),
    yearsExperience,
    skills: stringArray(value.skills),
    industries: stringArray(value.industries),
    workExperience: normalizeWorkExperience(value.work_experience),
    education: normalizeEducation(value.education),
    jobTitlesSeeking: stringArray(value.job_titles_seeking),
    remotePreference: enumValue(
      value.remote_preference,
      remotePreferences,
    ),
    preferredLocations: stringArray(value.preferred_locations),
    salaryExpectation: stringValue(value.salary_expectation),
    coverLetterTone: enumValue(
      value.cover_letter_tone,
      coverLetterTones,
    ),
    linkedinUrl: stringValue(value.linkedin_url),
    portfolioUrl: stringValue(value.portfolio_url),
    workAuthorization: enumValue(
      value.work_authorization,
      workAuthorizations,
    ),
    resumePdfUrl: stringValue(value.resume_pdf_url),
    resumePdfKey: stringValue(value.resume_pdf_key),
    isComplete: value.is_complete === true,
  };
}

function hasCompleteWorkExperience(roles: WorkExperience[]): boolean {
  return roles.some(
    (role) =>
      Boolean(
        role.company.trim() &&
          role.title.trim() &&
          role.startDate &&
          role.responsibilities.trim(),
      ) && (role.isCurrent || Boolean(role.endDate)),
  );
}

function hasCompleteEducation(education: Education): boolean {
  return Boolean(
    education.degree.trim() &&
      education.fieldOfStudy.trim() &&
      education.institution.trim() &&
      education.graduationYear.trim(),
  );
}

export function calculateProfileCompletion(
  profile: ProfileValues,
): ProfileCompletion {
  const checks = [
    { label: "Full name", complete: Boolean(profile.fullName.trim()) },
    { label: "Email", complete: Boolean(profile.email.trim()) },
    { label: "Phone", complete: Boolean(profile.phone.trim()) },
    { label: "Location", complete: Boolean(profile.location.trim()) },
    {
      label: "Current title",
      complete: Boolean(profile.currentTitle.trim()),
    },
    {
      label: "Experience level",
      complete: Boolean(profile.experienceLevel),
    },
    {
      label: "Years experience",
      complete: profile.yearsExperience !== null,
    },
    { label: "Skills", complete: profile.skills.length > 0 },
    {
      label: "Work experience",
      complete: hasCompleteWorkExperience(profile.workExperience),
    },
    {
      label: "Education",
      complete: hasCompleteEducation(profile.education),
    },
    {
      label: "Job titles",
      complete: profile.jobTitlesSeeking.length > 0,
    },
    {
      label: "Remote preference",
      complete: Boolean(profile.remotePreference),
    },
    {
      label: "Work authorization",
      complete: Boolean(profile.workAuthorization),
    },
  ];
  const completedCount = checks.filter((check) => check.complete).length;
  const missingFields = checks
    .filter((check) => !check.complete)
    .map((check) => check.label);

  return {
    percentage: Math.round((completedCount / checks.length) * 100),
    missingFields,
    isComplete: missingFields.length === 0,
  };
}

function parseJson(value: FormDataEntryValue | null): unknown {
  if (typeof value !== "string") {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function formString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function commaSeparated(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function profileFromFormData(
  formData: FormData,
  email: string,
): ProfileValues | null {
  const parsedSkills = parseJson(formData.get("skills"));
  const parsedIndustries = parseJson(formData.get("industries"));
  const parsedWorkExperience = parseJson(
    formData.get("workExperience"),
  );
  const experienceLevel = enumValue(
    formString(formData, "experienceLevel"),
    experienceLevels,
  );
  const remotePreference = enumValue(
    formString(formData, "remotePreference"),
    remotePreferences,
  );
  const coverLetterTone = enumValue(
    formString(formData, "coverLetterTone"),
    coverLetterTones,
  );
  const workAuthorization = enumValue(
    formString(formData, "workAuthorization"),
    workAuthorizations,
  );
  const yearsValue = formString(formData, "yearsExperience");
  const yearsExperience = yearsValue === "" ? null : Number(yearsValue);

  if (
    (formString(formData, "experienceLevel") && !experienceLevel) ||
    (formString(formData, "remotePreference") && !remotePreference) ||
    (formString(formData, "coverLetterTone") && !coverLetterTone) ||
    (formString(formData, "workAuthorization") && !workAuthorization) ||
    (yearsExperience !== null &&
      (!Number.isInteger(yearsExperience) || yearsExperience < 0)) ||
    !Array.isArray(parsedSkills) ||
    !Array.isArray(parsedIndustries) ||
    !Array.isArray(parsedWorkExperience)
  ) {
    return null;
  }

  return {
    fullName: formString(formData, "fullName"),
    email,
    phone: formString(formData, "phone"),
    location: formString(formData, "location"),
    currentTitle: formString(formData, "currentTitle"),
    experienceLevel,
    yearsExperience,
    skills: stringArray(parsedSkills),
    industries: stringArray(parsedIndustries),
    workExperience: normalizeWorkExperience(parsedWorkExperience).filter((role) =>
      Boolean(
        role.company ||
          role.title ||
          role.startDate ||
          role.endDate ||
          role.responsibilities,
      ),
    ),
    education: {
      degree: formString(formData, "highestDegree"),
      fieldOfStudy: formString(formData, "fieldOfStudy"),
      institution: formString(formData, "institution"),
      graduationYear: formString(formData, "graduationYear"),
    },
    jobTitlesSeeking: commaSeparated(
      formString(formData, "jobTitlesSeeking"),
    ),
    remotePreference,
    preferredLocations: commaSeparated(
      formString(formData, "preferredLocations"),
    ),
    salaryExpectation: formString(formData, "salaryExpectation"),
    coverLetterTone,
    linkedinUrl: formString(formData, "linkedinUrl"),
    portfolioUrl: formString(formData, "portfolioUrl"),
    workAuthorization,
    resumePdfUrl: "",
    resumePdfKey: "",
    isComplete: false,
  };
}
