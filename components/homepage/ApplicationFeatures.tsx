import Image from "next/image";

const features = [
  {
    title: "Understand your match score",
    description:
      "See how your profile lines up with each role before you apply. Get a clear breakdown of what fits and what’s missing.",
    active: false,
  },
  {
    title: "AI-Powered Job Matching",
    description:
      "Stop guessing which jobs are worth applying to. JobPilot scores every role against your actual skills so you focus on the ones that matter.",
    active: true,
  },
  {
    title: "Focus on the right roles",
    description:
      "Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying.",
    active: false,
  },
];

export function ApplicationFeatures() {
  return (
    <section className="grid min-h-[720px] lg:grid-cols-2">
      <div className="flex items-center bg-feature-canvas px-5 py-14 sm:px-12 lg:px-14">
        <Image
          src="/images/agnet-log.png"
          alt="JobPilot agent log showing job scanning and application preparation"
          width={2144}
          height={1656}
          sizes="(max-width: 1024px) 92vw, 48vw"
          className="h-auto w-full transition-transform duration-500 hover:-translate-y-1"
        />
      </div>

      <div className="border-t border-border lg:border-l lg:border-t-0">
        <div className="flex min-h-64 items-center px-8 py-14 sm:px-14 lg:px-20">
          <h2 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-button-dark sm:text-5xl">
            Apply With More
            <br />
            Confidence, Every Time
          </h2>
        </div>

        <div className="border-t border-border">
          {features.map((feature) => (
            <article
              key={feature.title}
              className={`relative border-b border-border px-8 py-9 sm:px-14 lg:px-20 ${
                feature.active ? "before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-success" : ""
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
    </section>
  );
}
