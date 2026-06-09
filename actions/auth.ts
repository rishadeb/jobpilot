"use server";

import { createServerClient } from "@insforge/sdk/ssr";
import { cookies } from "next/headers";

import { getInsforgeConfig } from "@/lib/insforge-config";

export type OAuthProvider = "google" | "github";

type StartOAuthResult = {
  success: boolean;
  url?: string;
  error?: string;
};

export async function startOAuth(
  provider: OAuthProvider,
): Promise<StartOAuthResult> {
  try {
    if (provider !== "google" && provider !== "github") {
      return {
        success: false,
        error: "Unsupported sign-in provider.",
      };
    }

    const insforge = createServerClient(getInsforgeConfig());
    const { data, error } = await insforge.auth.signInWithOAuth(provider, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/callback`,
      skipBrowserRedirect: true,
      additionalParams:
        provider === "google" ? { prompt: "select_account" } : undefined,
    });

    if (error || !data.url || !data.codeVerifier) {
      console.error("[actions/auth/startOAuth]", error);
      return {
        success: false,
        error: "Could not start sign in. Please try again.",
      };
    }

    const cookieStore = await cookies();
    cookieStore.set("jobpilot_oauth_verifier", data.codeVerifier, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 10,
    });

    return { success: true, url: data.url };
  } catch (error) {
    console.error("[actions/auth/startOAuth]", error);
    return {
      success: false,
      error: "Authentication is not configured yet. Please contact support.",
    };
  }
}
