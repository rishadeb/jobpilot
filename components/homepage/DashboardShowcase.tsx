import Image from "next/image";

export function DashboardShowcase() {
  return (
    <section className="overflow-hidden bg-feature-canvas px-5 pb-20 pt-14 sm:px-10 sm:pb-24 sm:pt-16 lg:px-20">
      <div className="showcase-enter mx-auto max-w-[1260px]">
        <Image
          src="/images/dashboard-demo.png"
          alt="JobPilot dashboard showing job totals, match rate, research activity, and recent activity"
          width={4788}
          height={2416}
          priority
          sizes="(max-width: 768px) 120vw, (max-width: 1440px) 90vw, 1260px"
          className="h-auto w-full drop-shadow-[0_20px_32px_color-mix(in_srgb,var(--color-info-dark)_16%,transparent)]"
        />
      </div>
    </section>
  );
}
