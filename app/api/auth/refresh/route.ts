import { refreshAuth } from "@insforge/sdk/ssr";

import { getInsforgeConfig } from "@/lib/insforge-config";

export async function POST(request: Request): Promise<Response> {
  try {
    const result = await refreshAuth({
      ...getInsforgeConfig(),
      request,
    });

    return result.response;
  } catch (error) {
    console.error("[api/auth/refresh]", error);
    return Response.json(
      { success: false, error: "Could not refresh authentication session." },
      { status: 500 },
    );
  }
}
