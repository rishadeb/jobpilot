import { CtaButtons } from "@/components/homepage/CtaButtons";

export function Hero() {
  return (
    <section className="soft-gradient flex min-h-[470px] items-center justify-center border-b border-border px-6 py-20 text-center sm:min-h-[520px] sm:px-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="hero-enter text-balance text-5xl font-semibold leading-[1.05] tracking-[-0.045em] text-hero-text sm:text-6xl lg:text-7xl">
          Job hunting is hard.
          <br />
          Your tools shouldn&apos;t be.
        </h1>
        <p className="hero-enter-delayed mx-auto mt-8 max-w-3xl text-pretty text-lg leading-8 text-text-slate-medium sm:text-xl">
          Stop applying blind. JobPilot finds the jobs, researches the companies,
          and gives you everything you need to stand out.
        </p>
        <div className="hero-enter-delayed mt-8">
          <CtaButtons centered />
        </div>
      </div>
    </section>
  );
}
