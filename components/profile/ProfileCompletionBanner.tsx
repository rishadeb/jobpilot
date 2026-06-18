import type { ProfileCompletion } from "@/types/profile";

type ProfileCompletionBannerProps = {
  completion: ProfileCompletion;
};

export function ProfileCompletionBanner({
  completion,
}: ProfileCompletionBannerProps) {
  const needsAttention = !completion.isComplete;

  return (
    <section
      className={`flex flex-col gap-6 rounded-xl border bg-surface p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8 ${
        needsAttention ? "border-error-border" : "border-success-light"
      }`}
    >
      <div>
        <div className="flex items-center gap-2">
          <span
            className={`flex size-5 items-center justify-center rounded-full border-2 text-xs font-semibold ${
              needsAttention
                ? "border-error text-error"
                : "border-success text-success"
            }`}
          >
            {needsAttention ? "!" : "✓"}
          </span>
          <h1 className="text-lg font-semibold text-text-primary">
            {needsAttention ? "Profile needs attention" : "Profile complete"}
          </h1>
        </div>
        <p className="mt-2 max-w-xl text-sm leading-6 text-text-secondary">
          {needsAttention
            ? "Complete the missing fields to improve your chance of getting tailored matches and generating quality resumes."
            : "Your profile is ready for job matching and resume generation."}
        </p>
        {completion.missingFields.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {completion.missingFields.map((field) => (
              <span
                key={field}
                className="rounded-sm bg-error-light px-2 py-1 text-xs font-medium uppercase text-error-dark"
              >
                {field}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div
        aria-label={`Profile completion: ${completion.percentage} percent`}
        className="relative flex size-28 shrink-0 items-center justify-center self-center sm:size-32"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          className="-rotate-90"
        >
          <circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            strokeWidth="3"
            className={
              needsAttention ? "stroke-error-border" : "stroke-success-light"
            }
          />
          <circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${completion.percentage} 100`}
            className={needsAttention ? "stroke-error" : "stroke-success"}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-3xl font-semibold text-text-primary">
          {completion.percentage}%
        </div>
      </div>
    </section>
  );
}
