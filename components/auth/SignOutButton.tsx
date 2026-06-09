"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { resetPostHogUser } from "@/lib/posthog-client";

export function SignOutButton(): React.ReactNode {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSignOut(): Promise<void> {
    setIsPending(true);
    setErrorMessage(null);

    try {
      await fetch("/api/auth/sign-out", {
        method: "POST",
      });

      resetPostHogUser();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("[SignOutButton]", error);
      setErrorMessage("Could not sign out. Please try again.");
      setIsPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isPending}
        className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Signing out..." : "Sign out"}
      </button>
      {errorMessage ? (
        <p role="alert" className="text-sm text-error">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
