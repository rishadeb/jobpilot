import Image from "next/image";
import Link from "next/link";

import { OAuthButtons } from "@/components/auth/OAuthButtons";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps): Promise<React.ReactNode> {
  const { error } = await searchParams;

  return (
    <main className="soft-gradient flex min-h-screen items-center justify-center px-5 py-12">
      <section className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <Link href="/" aria-label="JobPilot home" className="inline-block">
            <Image
              src="/logo.png"
              alt="JobPilot"
              width={148}
              height={50}
              priority
              className="mx-auto h-auto w-[148px]"
            />
          </Link>
          <h1 className="mt-8 text-2xl font-semibold text-text-primary">
            Find your next great role
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Sign in to discover better-fit jobs and research companies before
            you apply.
          </p>
        </div>

        <div className="mt-8">
          <OAuthButtons />
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-md bg-accent-muted px-3 py-2 text-center text-sm text-error"
          >
            Sign in was cancelled or could not be completed. Please try again.
          </p>
        ) : null}

        <p className="mt-6 text-center text-xs leading-5 text-text-muted">
          By continuing, you agree to use JobPilot responsibly.
        </p>
      </section>
    </main>
  );
}
