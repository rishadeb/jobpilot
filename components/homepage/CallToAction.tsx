import { CtaButtons } from "@/components/homepage/CtaButtons";

export function CallToAction() {
  return (
    <section className="soft-gradient flex min-h-[520px] items-center justify-center px-6 py-20 text-center sm:px-12">
      <div className="mx-auto max-w-4xl">
        <h2 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-button-dark sm:text-6xl">
          Your next job search can feel a lot less overwhelming
        </h2>
        <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-text-dark sm:text-xl">
          Set up your profile, upload your resume, and start finding matches in
          minutes.
        </p>
        <div className="mt-9">
          <CtaButtons centered />
        </div>
      </div>
    </section>
  );
}
