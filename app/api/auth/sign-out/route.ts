import { clearAuthCookies } from "@insforge/sdk/ssr";
import { NextResponse } from "next/server";

import { createInsforgeServer } from "@/lib/insforge-server";

export async function POST(): Promise<NextResponse> {
  try {
    const insforge = await createInsforgeServer();
    const { error } = await insforge.auth.signOut();

    if (error) {
      console.error("[api/auth/sign-out]", error);
    }

    const response = NextResponse.json({ success: true });
    clearAuthCookies(response.cookies);
    return response;
  } catch (error) {
    console.error("[api/auth/sign-out]", error);
    const response = NextResponse.json(
      { success: false, error: "Could not sign out." },
      { status: 500 },
    );
    clearAuthCookies(response.cookies);
    return response;
  }
}
