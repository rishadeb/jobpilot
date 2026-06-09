import Image from "next/image";

const features = [
  {
    title: "Find jobs that actually fit",
    description:
      "Search by title and location or paste a job link. Get matched roles you can quickly scan.",
    active: true,
  },
  {
    title: "Know the Company Before You Apply",
    description:
      "Stop guessing what a company is about. JobPilot browses their site and gives you everything you need to apply with confidence.",
    active: false,
  },
  {
    title: "Keep track of every application",
    description:
      "Keep a clear view of every job you’ve found, tailored. Your activity and progress all stay in one simple place.",
    active: false,
  },
];

export function JobSearchFeatures() {
  return (
    <section className="grid min-h-[720px] lg:grid-cols-2">
      <div className="border-b border-border lg:border-b-0 lg:border-r">
        <div className="flex min-h-64 items-center px-8 py-14 sm:px-14 lg:px-20">
          <h2 className="max-w-lg text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-button-dark sm:text-5xl">
            Manage Your Job
            <br />
            Search With Ease
          </h2>
        </div>

        <div className="border-t border-border">
          {features.map((feature) => (
            <article
              key={feature.title}
              className={`relative border-b border-border px-8 py-9 sm:px-14 lg:px-20 ${
                feature.active ? "before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-accent" : ""
              }`}
            >
              <h3 className="text-xl font-semibold text-text-darker">
                {feature.title}
              </h3>
              <p className="mt-3 max-w-xl text-base leading-7 text-text-slate-medium sm:text-lg">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="flex items-center bg-feature-canvas px-5 py-14 sm:px-12 lg:px-8">
        <Image
          src="/images/jobs-lists.png"
          alt="JobPilot jobs list with match scores, estimated salaries, and sources"
          width={2364}
          height={1778}
          sizes="(max-width: 1024px) 92vw, 48vw"
          className="h-auto w-full transition-transform duration-500 hover:-translate-y-1"
        />
      </div>
    </section>
  );
}
