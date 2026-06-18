import { JobDetailsIcon } from "@/components/job-details/JobDetailsIcon";
import { ResearchCompanyButton } from "@/components/job-details/ResearchCompanyButton";
import type { CompanyResearchDossier } from "@/types/jobs";

type CompanyResearchProps = {
  company: string;
  jobId: string;
  research: CompanyResearchDossier | null;
};

function BulletList({ items }: { items: string[] }): React.ReactElement {
  return (
    <ul className="mt-3 space-y-2 text-sm font-medium leading-6 text-text-primary">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DetailSection({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}): React.ReactElement {
  return (
    <section className="border-t border-border pt-5">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {title}
      </h3>
      {children}
    </section>
  );
}

function isUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}

function Dossier({
  research,
}: {
  research: CompanyResearchDossier;
}): React.ReactElement {
  return (
    <div className="grid gap-5 p-6 sm:p-7">
      <DetailSection title="Company Overview">
        <p className="mt-3 text-sm font-medium leading-6 text-text-primary">
          {research.companyOverview}
        </p>
      </DetailSection>

      <DetailSection title="Tech Stack">
        <div className="mt-3 flex flex-wrap gap-2">
          {research.techStack.map((item) => (
            <span
              key={item}
              className="rounded-full bg-accent-muted px-3 py-1 text-sm font-semibold text-accent"
            >
              {item}
            </span>
          ))}
        </div>
      </DetailSection>

      <DetailSection title="Culture">
        <BulletList items={research.culture} />
      </DetailSection>

      <DetailSection title="Why This Role">
        <p className="mt-3 text-sm font-medium leading-6 text-text-primary">
          {research.whyThisRole}
        </p>
      </DetailSection>

      <DetailSection title="Your Edge">
        <BulletList items={research.yourEdge} />
      </DetailSection>

      <DetailSection title="Gaps to Address">
        <BulletList items={research.gapsToAddress} />
      </DetailSection>

      <DetailSection title="Smart Questions">
        <BulletList items={research.smartQuestions} />
      </DetailSection>

      <DetailSection title="Interview Prep">
        <BulletList items={research.interviewPrep} />
      </DetailSection>

      <DetailSection title="Sources">
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-text-muted">
          {research.sources.map((source) =>
            isUrl(source) ? (
              <a
                key={source}
                href={source}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-accent"
              >
                {source}
              </a>
            ) : (
              <span key={source}>{source}</span>
            ),
          )}
        </div>
      </DetailSection>
    </div>
  );
}

function EmptyResearch({ company }: { company: string }): React.ReactElement {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center border-t border-border px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-surface-secondary text-text-muted">
        <JobDetailsIcon name="building" className="size-6" />
      </span>
      <h3 className="mt-6 text-base font-semibold text-text-primary">
        No research yet
      </h3>
      <p className="mt-2 max-w-xs text-base font-medium leading-6 text-text-muted">
        Click &quot;Research Company&quot; to let the AI browse {company}&apos;s
        public pages and build a dossier.
      </p>
    </div>
  );
}

export function CompanyResearch({
  company,
  jobId,
  research,
}: CompanyResearchProps): React.ReactElement {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <header className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-accent-muted text-accent">
            <JobDetailsIcon name="building" className="size-4" />
          </span>
          <h2 className="text-xl font-semibold text-text-primary">
            Company Research
          </h2>
        </div>
        <ResearchCompanyButton
          hasResearch={Boolean(research)}
          jobId={jobId}
        />
      </header>
      {research ? (
        <Dossier research={research} />
      ) : (
        <EmptyResearch company={company} />
      )}
    </section>
  );
}
