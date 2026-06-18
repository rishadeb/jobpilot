"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { SearchIcon } from "@/components/find-jobs/SearchIcon";
import { capturePostHogEvent } from "@/lib/posthog-client";
import type { FindJobsResult } from "@/types/jobs";

type SearchControlsProps = {
  userId: string;
};

type Feedback =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

function successMessage(result: FindJobsResult): string {
  const data = result.data;
  if (!data) {
    return "Search completed.";
  }

  const parts = [
    `Found ${data.discoveredCount} job${data.discoveredCount === 1 ? "" : "s"} and saved ${data.savedCount}.`,
    `${data.strongMatchCount} strong match${data.strongMatchCount === 1 ? "" : "es"}.`,
  ];

  if (data.skippedDuplicateCount > 0) {
    parts.push(
      `${data.skippedDuplicateCount} already saved.`,
    );
  }

  if (data.failedCount > 0) {
    parts.push(
      `${data.failedCount} could not be processed.`,
    );
  }

  return parts.join(" ");
}

export function SearchControls({
  userId,
}: SearchControlsProps): React.ReactElement {
  const [isSearching, setIsSearching] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const router = useRouter();

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (isSearching) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const jobTitle = String(formData.get("jobTitle") ?? "").trim();
    const location = String(formData.get("location") ?? "").trim();

    if (!jobTitle) {
      setFeedback({
        type: "error",
        message: "Enter a job title before searching.",
      });
      return;
    }

    if (jobTitle.length > 120 || location.length > 120) {
      setFeedback({
        type: "error",
        message: "Keep the job title and location under 120 characters.",
      });
      return;
    }

    setIsSearching(true);
    setFeedback(null);
    capturePostHogEvent("job_search_started", {
      userId,
      jobTitle,
      location,
    });

    try {
      const response = await fetch("/api/agent/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle, location }),
      });
      const result: FindJobsResult = await response.json();

      if (!response.ok || !result.success) {
        setFeedback({
          type: "error",
          message:
            result.error ??
            "Could not complete the job search. Please try again.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: successMessage(result),
      });
      router.refresh();
    } catch (error) {
      console.error("[components/find-jobs/SearchControls]", error);
      setFeedback({
        type: "error",
        message: "Could not reach the job search service. Please try again.",
      });
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <section
      aria-label="Job search controls"
      className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <form
        onSubmit={handleSubmit}
        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
      >
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-dark">
            Job Title
          </span>
          <span className="flex min-h-14 items-center gap-3 rounded-md border border-border bg-surface px-4 text-text-muted shadow-sm transition-colors focus-within:border-accent focus-within:ring-1 focus-within:ring-accent">
            <SearchIcon className="size-5 shrink-0" />
            <input
              type="text"
              name="jobTitle"
              placeholder="Frontend Engineer"
              maxLength={120}
              disabled={isSearching}
              className="min-w-0 flex-1 bg-transparent text-base text-text-primary outline-none placeholder:text-text-muted"
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-text-dark">
            Location
          </span>
          <input
            type="text"
            name="location"
            placeholder="Remote, New York..."
            maxLength={120}
            disabled={isSearching}
            className="min-h-14 w-full rounded-md border border-border bg-surface px-4 text-base text-text-primary shadow-sm outline-none transition-colors placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </label>

        <button
          type="submit"
          disabled={isSearching}
          className="inline-flex min-h-14 items-center justify-center gap-3 rounded-md bg-accent px-7 text-base font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <SearchIcon className="size-5" />
          {isSearching ? "Finding Jobs..." : "Find Jobs"}
        </button>
      </form>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-5 flex min-h-14 items-center gap-3 rounded-md border px-4 text-sm font-medium sm:text-base ${
            feedback.type === "success"
              ? "border-success-light bg-success-lightest text-success-dark"
              : "border-error-border bg-accent-muted text-error"
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={`size-5 shrink-0 ${
              feedback.type === "success"
                ? "text-success"
                : "text-error"
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            {feedback.type === "success" ? (
              <>
                <path d="m12 2 1.4 5.6L19 9l-5.6 1.4L12 16l-1.4-5.6L5 9l5.6-1.4L12 2Z" />
                <path d="m18 15 .7 2.3L21 18l-2.3.7L18 21l-.7-2.3L15 18l2.3-.7L18 15Z" />
              </>
            ) : (
              <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16h.01" />
              </>
            )}
          </svg>
          <span>{feedback.message}</span>
        </div>
      ) : null}
    </section>
  );
}
