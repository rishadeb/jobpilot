import { createServerClient, setAuthCookies } from "@insforge/sdk/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getInsforgeConfig } from "@/lib/insforge-config";

export async function GET(request: Request): Promise<NextResponse> {
  const loginUrl = new URL("/login", request.url);
  const dashboardUrl = new URL("/dashboard", request.url);

  try {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("insforge_code");
    const providerError = requestUrl.searchParams.get("error");
    const cookieStore = await cookies();
    const codeVerifier = cookieStore.get("jobpilot_oauth_verifier")?.value;

    if (providerError || !code || !codeVerifier) {
      loginUrl.searchParams.set("error", "oauth_callback");
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("jobpilot_oauth_verifier");
      return response;
    }

    const insforge = createServerClient(getInsforgeConfig());
    const { data, error } = await insforge.auth.exchangeOAuthCode(
      code,
      codeVerifier,
    );

    if (error || !data?.accessToken || !data.refreshToken) {
      console.error("[auth/callback]", error);
      loginUrl.searchParams.set("error", "oauth_session");
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("jobpilot_oauth_verifier");
      return response;
    }

    const response = NextResponse.redirect(dashboardUrl);
    setAuthCookies(response.cookies, {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    response.cookies.delete("jobpilot_oauth_verifier");

    return response;
  } catch (error) {
    console.error("[auth/callback]", error);
    loginUrl.searchParams.set("error", "oauth_unexpected");
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete("jobpilot_oauth_verifier");
    return response;
  }
}
