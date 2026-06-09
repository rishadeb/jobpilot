"use client";

import { useState } from "react";

import {
  startOAuth,
  type OAuthProvider,
} from "@/actions/auth";

export function OAuthButtons(): React.ReactNode {
  const [pendingProvider, setPendingProvider] =
    useState<OAuthProvider | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSignIn(provider: OAuthProvider): Promise<void> {
    setPendingProvider(provider);
    setErrorMessage(null);

    try {
      const result = await startOAuth(provider);

      if (!result.success || !result.url) {
        const message = result.error ?? "Could not start sign in. Please try again.";
        setErrorMessage(message);
        setPendingProvider(null);
        return;
      }

      window.location.assign(result.url);
    } catch (error) {
      console.error("[OAuthButtons]", error);
      const message = "Authentication is not configured yet. Please contact support.";
      setErrorMessage(message);
      setPendingProvider(null);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => handleSignIn("google")}
        disabled={pendingProvider !== null}
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-4 py-3 text-sm font-medium text-text-primary transition-colors hover:border-accent hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="currentColor"
        >
          <path d="M21.6 12.23c0-.71-.06-1.24-.2-1.79h-9.18v3.33h5.39a4.64 4.64 0 0 1-2 2.96l-.02.11 2.9 2.25.2.02c1.84-1.7 2.91-4.2 2.91-6.88Z" />
          <path d="M12.22 21.8c2.63 0 4.84-.86 6.46-2.69l-3.08-2.38c-.82.56-1.92.96-3.38.96a5.87 5.87 0 0 1-5.55-4.05l-.11.01-3.01 2.33-.04.1a9.76 9.76 0 0 0 8.71 5.72Z" />
          <path d="M6.67 13.64a6.04 6.04 0 0 1-.32-1.92c0-.67.12-1.31.31-1.92v-.12L3.62 7.31l-.1.05A9.79 9.79 0 0 0 2.46 11.72c0 1.57.38 3.05 1.05 4.36l3.16-2.44Z" />
          <path d="M12.22 5.75c1.82 0 3.05.79 3.75 1.44l2.78-2.7C17.05 2.91 14.85 2 12.22 2a9.76 9.76 0 0 0-8.71 5.36L6.66 9.8a5.9 5.9 0 0 1 5.56-4.05Z" />
        </svg>
        {pendingProvider === "google"
          ? "Connecting to Google..."
          : "Continue with Google"}
      </button>

      <button
        type="button"
        onClick={() => handleSignIn("github")}
        disabled={pendingProvider !== null}
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-button-dark px-4 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-overlay disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="currentColor"
        >
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.82c.85 0 1.69.11 2.48.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86v2.76c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
        {pendingProvider === "github"
          ? "Connecting to GitHub..."
          : "Continue with GitHub"}
      </button>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-md bg-accent-muted px-3 py-2 text-center text-sm text-error"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
