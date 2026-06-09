import { initializePostHog } from "@/lib/posthog-client";

try {
  initializePostHog();
} catch (error) {
  console.error("[instrumentation-client]", error);
}
