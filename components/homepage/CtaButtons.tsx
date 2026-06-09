import Link from "next/link";

type CtaButtonsProps = {
  centered?: boolean;
};

export function CtaButtons({ centered = false }: CtaButtonsProps) {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row ${
        centered ? "items-center justify-center" : ""
      }`}
    >
      <Link
        href="/login"
        prefetch={false}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-button-dark px-7 py-3 text-base font-medium text-accent-foreground transition-transform hover:-translate-y-0.5 hover:bg-overlay"
      >
        Get Started
        <span
          aria-hidden="true"
          className="text-sm text-text-muted transition-transform group-hover:translate-x-0.5"
        >
          ▶
        </span>
      </Link>
      <Link
        href="/find-jobs"
        prefetch={false}
        className="inline-flex min-h-12 items-center justify-center rounded-md border border-border-muted bg-surface/70 px-7 py-3 text-base font-medium text-hero-text transition-colors hover:border-accent hover:bg-surface"
      >
        Find Your First Match
      </Link>
    </div>
  );
}
