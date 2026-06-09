import {
  clearAuthCookies,
  createServerClient,
  updateSession,
  type CookieOptions,
  type CookieStore,
} from "@insforge/sdk/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getInsforgeConfig } from "@/lib/insforge-config";

const protectedRoutes = ["/dashboard", "/profile", "/find-jobs"];

function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function redirectWithCookies(
  destination: URL,
  source: NextResponse,
): NextResponse {
  const redirectResponse = NextResponse.redirect(destination);

  for (const cookie of source.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }

  return redirectResponse;
}

async function hasValidUser(accessToken: string): Promise<boolean> {
  const insforge = createServerClient({
    ...getInsforgeConfig(),
    accessToken,
    retryCount: 0,
    timeout: 5_000,
  });
  const { data, error } = await insforge.auth.getCurrentUser();

  if (error) {
    if (error.statusCode !== 401) {
      console.error("[proxy/hasValidUser]", error);
    }
    return false;
  }

  return Boolean(data.user);
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const response = NextResponse.next({ request });

  function setRequestCookie(
    options: { name: string; value: string } & CookieOptions,
  ): void;
  function setRequestCookie(
    name: string,
    value: string,
    options?: CookieOptions,
  ): void;
  function setRequestCookie(
    nameOrOptions: string | ({ name: string; value: string } & CookieOptions),
    value?: string,
    options?: CookieOptions,
  ): void {
    request.cookies.set(
      typeof nameOrOptions === "string"
        ? { ...options, name: nameOrOptions, value: value ?? "" }
        : nameOrOptions,
    );
  }

  function setResponseCookie(
    options: { name: string; value: string } & CookieOptions,
  ): void;
  function setResponseCookie(
    name: string,
    value: string,
    options?: CookieOptions,
  ): void;
  function setResponseCookie(
    nameOrOptions: string | ({ name: string; value: string } & CookieOptions),
    value?: string,
    options?: CookieOptions,
  ): void {
    response.cookies.set(
      typeof nameOrOptions === "string"
        ? { ...options, name: nameOrOptions, value: value ?? "" }
        : nameOrOptions,
    );
  }

  const requestCookies: CookieStore = {
    get: (name) => request.cookies.get(name),
    set: setRequestCookie,
    delete: (nameOrOptions) => {
      request.cookies.delete(
        typeof nameOrOptions === "string"
          ? nameOrOptions
          : nameOrOptions.name,
      );
    },
  };
  const responseCookies: CookieStore = {
    get: (name) => response.cookies.get(name),
    set: setResponseCookie,
    delete: (nameOrOptions) => {
      response.cookies.delete(
        typeof nameOrOptions === "string"
          ? nameOrOptions
          : nameOrOptions.name,
      );
    },
  };

  try {
    const { accessToken } = await updateSession({
      ...getInsforgeConfig(),
      requestCookies,
      responseCookies,
    });
    const isAuthenticated = accessToken
      ? await hasValidUser(accessToken)
      : false;

    if (accessToken && !isAuthenticated) {
      clearAuthCookies(requestCookies);
      clearAuthCookies(responseCookies);
    }

    if (!isAuthenticated && isProtectedRoute(request.nextUrl.pathname)) {
      return redirectWithCookies(new URL("/login", request.url), response);
    }

    if (
      isAuthenticated &&
      (request.nextUrl.pathname === "/" ||
        request.nextUrl.pathname === "/login")
    ) {
      return redirectWithCookies(
        new URL("/dashboard", request.url),
        response,
      );
    }

    return response;
  } catch (error) {
    console.error("[proxy]", error);

    if (isProtectedRoute(request.nextUrl.pathname)) {
      return redirectWithCookies(new URL("/login", request.url), response);
    }

    return response;
  }
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/dashboard/:path*",
    "/profile/:path*",
    "/find-jobs/:path*",
  ],
};
