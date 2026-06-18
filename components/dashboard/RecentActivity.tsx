export type RecentActivityEntry = {
  id: string;
  activity: string;
  tone: "info" | "success";
  timestamp: string;
};

type RecentActivityProps = {
  activities: RecentActivityEntry[];
};

function dotClass(tone: RecentActivityEntry["tone"]): string {
  if (tone === "info") {
    return "bg-info";
  }

  return "bg-success";
}

export function RecentActivity({
  activities,
}: RecentActivityProps): React.ReactElement {
  return (
    <section
      aria-labelledby="recent-activity-title"
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border px-6 py-6">
        <h2
          id="recent-activity-title"
          className="text-lg font-semibold text-text-primary"
        >
          Recent Activity
        </h2>
      </header>

      {activities.length > 0 ? (
        <ol className="px-6 py-7">
          {activities.map((entry, index) => (
            <li key={entry.id} className="flex gap-5">
              <span className="flex w-4 shrink-0 flex-col items-center">
                <span
                  className={`mt-1 size-3 rounded-full border-4 border-accent-muted ${dotClass(entry.tone)}`}
                />
                {index < activities.length - 1 ? (
                  <span className="mt-2 h-12 w-px bg-border" />
                ) : null}
              </span>
              <span className="min-w-0 pb-7 last:pb-0">
                <span className="block text-base font-semibold text-text-primary">
                  {entry.activity}
                </span>
                <span className="mt-2 block text-sm text-text-muted">
                  {entry.timestamp}
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="px-6 py-8 text-sm font-medium text-text-muted">
          No activity yet. Search for jobs or research a company to see updates
          here.
        </p>
      )}
    </section>
  );
}
