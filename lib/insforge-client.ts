import type { InsForgeClient } from "@insforge/sdk";
import { createBrowserClient } from "@insforge/sdk/ssr";

import { getInsforgeConfig } from "@/lib/insforge-config";

export function createInsforgeBrowser(): InsForgeClient {
  return createBrowserClient(getInsforgeConfig());
}
