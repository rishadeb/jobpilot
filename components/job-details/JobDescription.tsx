import { JobDetailsIcon } from "@/components/job-details/JobDetailsIcon";

export type JobDescriptionSection = {
  items?: string[];
  text?: string;
  title: string;
};

type JobDescriptionProps = {
  fullDescriptionUrl: string | null;
  isProviderPreview: boolean;
  sections: JobDescriptionSection[];
};

export function JobDescription({
  fullDescriptionUrl,
  isProviderPreview,
  sections,
}: JobDescriptionProps): React.ReactElement {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-surface-secondary text-text-secondary">
            <JobDetailsIcon name="file" className="size-4" />
          </span>
          <h2 className="text-xl font-semibold text-text-primary">
            Job Description
          </h2>
        </div>

        {isProviderPreview ? (
          <span className="w-fit rounded-full bg-surface-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Provider preview
          </span>
        ) : null}
      </div>

      <div className="mt-7 space-y-6">
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              {section.title}
            </h3>
            {section.text ? (
              <p className="mt-3 whitespace-pre-line text-base font-medium leading-7 text-text-primary">
                {section.text}
              </p>
            ) : null}
            {section.items && section.items.length > 0 ? (
              <ul className="mt-3 space-y-2 text-base font-medium leading-7 text-text-primary">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-3 size-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>

      {isProviderPreview ? (
        <div className="mt-7 rounded-md border border-border bg-surface-secondary p-4">
          <p className="text-sm font-medium leading-6 text-text-secondary">
            Adzuna provides this listing as a preview. Open the original post to
            read the remaining description without truncation.
          </p>
          {fullDescriptionUrl ? (
            <a
              href={fullDescriptionUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-semibold text-text-primary shadow-sm transition-colors hover:border-accent hover:bg-surface"
            >
              <JobDetailsIcon name="external-link" className="size-4" />
              Continue on full job post
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
