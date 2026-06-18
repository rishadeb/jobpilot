import { JobDetailsIcon } from "@/components/job-details/JobDetailsIcon";

type MatchScoreProps = {
  matchedSkills: string[];
  matchReason: string;
  missingSkills: string[];
};

function SkillBadge({
  children,
  kind,
}: {
  children: string;
  kind: "matched" | "missing";
}): React.ReactElement {
  const isMatched = kind === "matched";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
        isMatched
          ? "bg-success-lightest text-success-foreground"
          : "bg-accent-muted text-accent"
      }`}
    >
      <JobDetailsIcon
        name={isMatched ? "check" : "x"}
        className="size-3.5"
      />
      {children}
    </span>
  );
}

export function MatchScore({
  matchedSkills,
  matchReason,
  missingSkills,
}: MatchScoreProps): React.ReactElement {
  return (
    <>
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-success-lightest text-success">
            <JobDetailsIcon name="sparkles" className="size-4" />
          </span>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            AI Match Reasoning
          </h2>
        </div>
        <p className="mt-6 text-base font-medium leading-7 text-text-primary">
          {matchReason}
        </p>
      </section>

      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Required Skills vs Your Profile
        </h2>

        <div className="mt-5">
          <h3 className="text-sm font-medium text-text-muted">You have</h3>
          {matchedSkills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {matchedSkills.map((skill) => (
                <SkillBadge key={skill} kind="matched">
                  {skill}
                </SkillBadge>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm font-medium text-text-muted">
              No matched skills saved yet.
            </p>
          )}
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-medium text-text-muted">Gap skills</h3>
          {missingSkills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {missingSkills.map((skill) => (
                <SkillBadge key={skill} kind="missing">
                  {skill}
                </SkillBadge>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm font-medium text-text-muted">
              No major gaps were identified for this match.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
