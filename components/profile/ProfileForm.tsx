"use client";

import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useState,
} from "react";

import { saveProfile } from "@/actions/profile";
import { ProfileField } from "@/components/profile/ProfileField";
import { ProfileSelect } from "@/components/profile/ProfileSelect";
import type {
  ProfileCompletion,
  ProfileValues,
  WorkExperience,
} from "@/types/profile";

type ProfileFormProps = {
  profile: ProfileValues;
  onCompletionChange: (completion: ProfileCompletion) => void;
};

type SubmitStatus = {
  kind: "idle" | "success" | "warning" | "error";
  message: string;
};

function createEmptyRole(id: string): WorkExperience {
  return {
    id,
    company: "",
    title: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    responsibilities: "",
  };
}

function addUniqueTag(tags: string[], value: string): string[] {
  const normalizedValue = value.trim();

  if (
    !normalizedValue ||
    tags.some((tag) => tag.toLowerCase() === normalizedValue.toLowerCase())
  ) {
    return tags;
  }

  return [...tags, normalizedValue];
}

export function ProfileForm({
  profile,
  onCompletionChange,
}: ProfileFormProps) {
  const router = useRouter();
  const [skills, setSkills] = useState(profile.skills);
  const [industries, setIndustries] = useState(profile.industries);
  const [skillInput, setSkillInput] = useState("");
  const [industryInput, setIndustryInput] = useState("");
  const [roles, setRoles] = useState<WorkExperience[]>(
    profile.workExperience.length > 0
      ? profile.workExperience
      : [createEmptyRole("role-empty")],
  );
  const [isPending, setIsPending] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>({
    kind: "idle",
    message: "",
  });

  function addSkill(): void {
    setSkills((currentSkills) => addUniqueTag(currentSkills, skillInput));
    setSkillInput("");
  }

  function addIndustry(): void {
    setIndustries((currentIndustries) =>
      addUniqueTag(currentIndustries, industryInput),
    );
    setIndustryInput("");
  }

  function handleTagEnter(
    event: KeyboardEvent<HTMLInputElement>,
    addTag: () => void,
  ): void {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  }

  function updateRole(
    roleId: string,
    field: keyof Omit<WorkExperience, "id">,
    value: string | boolean,
  ): void {
    setRoles((currentRoles) =>
      currentRoles.map((role) =>
        role.id === roleId
          ? {
              ...role,
              [field]: value,
              ...(field === "isCurrent" && value === true
                ? { endDate: "" }
                : {}),
            }
          : role,
      ),
    );
  }

  function addRole(): void {
    if (roles.length < 3) {
      setRoles((currentRoles) => [
        ...currentRoles,
        createEmptyRole(crypto.randomUUID()),
      ]);
    }
  }

  function removeRole(roleId: string): void {
    setRoles((currentRoles) => {
      const remainingRoles = currentRoles.filter(
        (role) => role.id !== roleId,
      );
      return remainingRoles.length > 0
        ? remainingRoles
        : [createEmptyRole(crypto.randomUUID())];
    });
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setIsPending(true);
    setStatus({ kind: "idle", message: "" });

    const formData = new FormData(event.currentTarget);
    formData.set("skills", JSON.stringify(skills));
    formData.set("industries", JSON.stringify(industries));
    formData.set("workExperience", JSON.stringify(roles));

    const saveResult = await saveProfile(formData);

    if (!saveResult.success || !saveResult.completion) {
      setStatus({
        kind: "error",
        message: saveResult.error ?? "Could not save your profile.",
      });
      setIsPending(false);
      return;
    }

    onCompletionChange(saveResult.completion);
    setStatus({
      kind: "success",
      message: "Profile saved.",
    });
    setIsPending(false);
    router.refresh();
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div className="border-b border-border pb-5">
        <h2 className="text-xl font-semibold text-text-primary">
          Profile Information
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          This context is used to accurately represent you in agent interactions.
        </p>
      </div>

      <form className="divide-y divide-border" onSubmit={handleSubmit}>
        <fieldset className="py-8" disabled={isPending}>
          <legend className="mb-6 text-base font-semibold text-text-primary">
            Personal Info
          </legend>
          <div className="grid gap-5 md:grid-cols-2">
            <ProfileField
              label="Full Name"
              name="fullName"
              defaultValue={profile.fullName}
              placeholder="John Doe"
            />
            <ProfileField
              label="Email"
              name="email"
              type="email"
              defaultValue={profile.email}
              placeholder="john.doe@example.com"
              disabled
            />
            <ProfileField
              label="Phone Number"
              name="phone"
              defaultValue={profile.phone}
              placeholder="+27 82 123 4567"
            />
            <ProfileField
              label="Location"
              name="location"
              defaultValue={profile.location}
              placeholder="Johannesburg, South Africa"
            />
            <ProfileField
              label="LinkedIn URL"
              name="linkedinUrl"
              defaultValue={profile.linkedinUrl}
              placeholder="https://linkedin.com/in/johndoe"
            />
            <ProfileField
              label="Portfolio / GitHub"
              name="portfolioUrl"
              defaultValue={profile.portfolioUrl}
              placeholder="https://github.com/johndoe"
            />
            <ProfileSelect
              label="Work Authorization"
              name="workAuthorization"
              defaultValue={profile.workAuthorization}
              placeholder="Select authorization"
              options={[
                { value: "citizen", label: "South African Citizen" },
                {
                  value: "permanent_resident",
                  label: "Permanent Resident",
                },
                {
                  value: "visa_required",
                  label: "Requires Work Visa / Sponsorship",
                },
              ]}
            />
          </div>
        </fieldset>

        <fieldset className="py-8" disabled={isPending}>
          <legend className="mb-6 text-base font-semibold text-text-primary">
            Professional Info
          </legend>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <ProfileField
                label="Current/Recent Job Title"
                name="currentTitle"
                defaultValue={profile.currentTitle}
                placeholder="Frontend Engineer"
              />
            </div>
            <ProfileSelect
              label="Experience Level"
              name="experienceLevel"
              defaultValue={profile.experienceLevel}
              placeholder="Select level"
              options={[
                { value: "junior", label: "Junior" },
                { value: "mid", label: "Mid" },
                { value: "senior", label: "Senior" },
                { value: "lead", label: "Lead" },
              ]}
            />
            <ProfileField
              label="Years of Experience"
              name="yearsExperience"
              type="number"
              defaultValue={profile.yearsExperience ?? ""}
              placeholder="4"
            />

            <div className="md:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Skills
              </span>
              <div className="flex gap-2">
                <input
                  value={skillInput}
                  placeholder="Add a skill"
                  onChange={(event) => setSkillInput(event.target.value)}
                  onKeyDown={(event) => handleTagEnter(event, addSkill)}
                  className="h-11 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="rounded-md bg-surface-tertiary px-4 text-sm font-medium text-text-dark transition-colors hover:bg-border"
                >
                  Add
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-md bg-surface-tertiary px-3 py-1.5 text-xs font-medium text-text-dark"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      onClick={() =>
                        setSkills((currentSkills) =>
                          currentSkills.filter((item) => item !== skill),
                        )
                      }
                      className="text-text-muted transition-colors hover:text-error"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Industries Worked In (Optional)
              </span>
              <div className="flex gap-2">
                <input
                  value={industryInput}
                  placeholder="E.g. FinTech, Healthcare"
                  onChange={(event) => setIndustryInput(event.target.value)}
                  onKeyDown={(event) => handleTagEnter(event, addIndustry)}
                  className="h-11 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={addIndustry}
                  className="rounded-md bg-surface-tertiary px-4 text-sm font-medium text-text-dark transition-colors hover:bg-border"
                >
                  Add
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {industries.map((industry) => (
                  <span
                    key={industry}
                    className="inline-flex items-center gap-1 rounded-md bg-surface-tertiary px-3 py-1.5 text-xs font-medium text-text-dark"
                  >
                    {industry}
                    <button
                      type="button"
                      aria-label={`Remove ${industry}`}
                      onClick={() =>
                        setIndustries((currentIndustries) =>
                          currentIndustries.filter(
                            (item) => item !== industry,
                          ),
                        )
                      }
                      className="text-text-muted transition-colors hover:text-error"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset className="py-8" disabled={isPending}>
          <div className="mb-6 flex items-center justify-between">
            <legend className="text-base font-semibold text-text-primary">
              Work Experience
            </legend>
            <button
              type="button"
              onClick={addRole}
              disabled={roles.length >= 3}
              className="text-sm font-medium text-accent transition-colors hover:text-accent-dark disabled:cursor-not-allowed disabled:text-text-muted"
            >
              +&nbsp; Add role
            </button>
          </div>

          <div className="space-y-5">
            {roles.map((role, index) => (
              <div
                key={role.id}
                className="rounded-xl border border-border bg-surface-secondary p-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-sm font-semibold text-text-primary">
                    Role {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeRole(role.id)}
                    className="text-xs font-medium text-text-secondary transition-colors hover:text-error"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      Company Name
                    </span>
                    <input
                      value={role.company}
                      placeholder="Yoco"
                      onChange={(event) =>
                        updateRole(role.id, "company", event.target.value)
                      }
                      className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      Job Title
                    </span>
                    <input
                      value={role.title}
                      placeholder="Frontend Engineer"
                      onChange={(event) =>
                        updateRole(role.id, "title", event.target.value)
                      }
                      className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      Start Date
                    </span>
                    <input
                      type="month"
                      value={role.startDate}
                      onChange={(event) =>
                        updateRole(role.id, "startDate", event.target.value)
                      }
                      className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-1 focus:ring-accent"
                    />
                  </label>
                  <div>
                    <div className="mb-2 flex min-h-4 items-center justify-between gap-3">
                      <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        End Date
                      </span>
                      <label className="flex items-center gap-2 text-xs text-text-secondary">
                        <input
                          type="checkbox"
                          checked={role.isCurrent}
                          onChange={(event) =>
                            updateRole(
                              role.id,
                              "isCurrent",
                              event.target.checked,
                            )
                          }
                          className="size-4 accent-accent"
                        />
                        Currently working here
                      </label>
                    </div>
                    <input
                      type="month"
                      value={role.endDate}
                      disabled={role.isCurrent}
                      onChange={(event) =>
                        updateRole(role.id, "endDate", event.target.value)
                      }
                      className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none transition focus:border-accent focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:bg-surface-tertiary"
                    />
                  </div>
                  <label className="block md:col-span-2">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      Key Responsibilities
                    </span>
                    <textarea
                      value={role.responsibilities}
                      rows={4}
                      placeholder="Describe your main responsibilities and impact."
                      onChange={(event) =>
                        updateRole(
                          role.id,
                          "responsibilities",
                          event.target.value,
                        )
                      }
                      className="w-full resize-y rounded-md border border-border bg-surface px-3 py-3 text-sm leading-6 text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="py-8" disabled={isPending}>
          <legend className="mb-6 text-base font-semibold text-text-primary">
            Education
          </legend>
          <div className="grid gap-5 md:grid-cols-2">
            <ProfileSelect
              label="Highest Degree"
              name="highestDegree"
              defaultValue={profile.education.degree}
              placeholder="Select degree"
              options={[
                { value: "high_school", label: "High School" },
                { value: "certificate", label: "Certificate / Diploma" },
                { value: "bachelors", label: "Bachelor's Degree" },
                { value: "honours", label: "Honours Degree" },
                { value: "masters", label: "Master's Degree" },
                { value: "doctorate", label: "Doctorate" },
              ]}
            />
            <ProfileField
              label="Field of Study"
              name="fieldOfStudy"
              defaultValue={profile.education.fieldOfStudy}
              placeholder="Computer Science"
            />
            <ProfileField
              label="Institution Name"
              name="institution"
              defaultValue={profile.education.institution}
              placeholder="E.g. University of Cape Town"
            />
            <ProfileField
              label="Graduation Year"
              name="graduationYear"
              type="number"
              defaultValue={profile.education.graduationYear}
              placeholder="YYYY"
            />
          </div>
        </fieldset>

        <fieldset className="py-8" disabled={isPending}>
          <legend className="mb-6 text-base font-semibold text-text-primary">
            Job Preferences
          </legend>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <ProfileField
                label="Job Titles Seeking"
                name="jobTitlesSeeking"
                defaultValue={profile.jobTitlesSeeking.join(", ")}
                placeholder="Frontend Engineer, React Developer"
              />
            </div>
            <ProfileSelect
              label="Remote Preference"
              name="remotePreference"
              defaultValue={profile.remotePreference}
              placeholder="Select preference"
              options={[
                { value: "any", label: "Any" },
                { value: "remote", label: "Remote" },
                { value: "hybrid", label: "Hybrid" },
                { value: "onsite", label: "Onsite" },
              ]}
            />
            <ProfileField
              label="Salary Expectation (Optional)"
              name="salaryExpectation"
              defaultValue={profile.salaryExpectation}
              placeholder="E.g. R720,000 per year"
            />
            <div className="md:col-span-2">
              <ProfileField
                label="Preferred Locations (Optional)"
                name="preferredLocations"
                defaultValue={profile.preferredLocations.join(", ")}
                placeholder="E.g. Johannesburg, Cape Town"
              />
            </div>
            <ProfileSelect
              label="Cover Letter Tone"
              name="coverLetterTone"
              defaultValue={profile.coverLetterTone || "formal"}
              options={[
                { value: "formal", label: "Professional" },
                { value: "casual", label: "Casual" },
                { value: "enthusiastic", label: "Enthusiastic" },
              ]}
            />
          </div>
        </fieldset>

        <div className="pt-8">
          {status.message ? (
            <p
              role="status"
              className={`mb-4 rounded-md px-3 py-2 text-sm ${
                status.kind === "success"
                  ? "bg-success-lightest text-success-dark"
                  : status.kind === "warning"
                    ? "bg-accent-muted text-warning"
                    : "bg-error-light text-error-dark"
              }`}
            >
              {status.message}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </section>
  );
}
