"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { JobDetailsIcon } from "@/components/job-details/JobDetailsIcon";
import type { ResearchCompanyResult } from "@/types/jobs";

type Feedback =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

type ResearchCompanyButtonProps = {
  hasResearch: boolean;
  jobId: string;
};

export function ResearchCompanyButton({
  hasResearch,
  jobId,
}: ResearchCompanyButtonProps): React.ReactElement {
  const [isResearching, setIsResearching] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const router = useRouter();

  async function handleResearch(): Promise<void> {
    if (isResearching) {
      return;
    }

    setIsResearching(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/agent/research", {
        body: JSON.stringify({ jobId }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const result: ResearchCompanyResult = await response.json();

      if (!response.ok || !result.success) {
        setFeedback({
          type: "error",
          message:
            result.error ??
            "Could not complete company research. Please try again.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: "Research complete.",
      });
      router.refresh();
    } catch (error) {
      console.error("[components/job-details/ResearchCompanyButton]", error);
      setFeedback({
        type: "error",
        message: "Could not reach the research service. Please try again.",
      });
    } finally {
      setIsResearching(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        disabled={isResearching}
        onClick={handleResearch}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        <JobDetailsIcon name="search" className="size-4" />
        {isResearching
          ? "Researching..."
          : hasResearch
            ? "Research Again"
            : "Research Company"}
      </button>

      {feedback ? (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={`max-w-64 text-xs font-medium leading-5 ${
            feedback.type === "success"
              ? "text-success-dark"
              : "text-error"
          }`}
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
