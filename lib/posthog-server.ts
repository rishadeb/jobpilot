import { PostHog } from "posthog-node";

import type {
  PostHogEventName,
  PostHogEventProperties,
} from "@/lib/posthog-events";

function getPostHogKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_POSTHOG_KEY ??
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
  );
}

export function getPostHogClient(): PostHog | null {
  const key = getPostHogKey();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!key || !host) {
    return null;
  }

  return new PostHog(key, {
    host,
    flushAt: 1,
    flushInterval: 0,
  });
}

export async function capturePostHogServerEvent<
  EventName extends PostHogEventName,
>(
  event: EventName,
  properties: PostHogEventProperties[EventName],
): Promise<void> {
  const posthog = getPostHogClient();

  if (!posthog) {
    return;
  }

  try {
    posthog.capture({
      distinctId: properties.userId,
      event,
      properties,
    });
  } catch (error) {
    console.error(`[posthog/${event}/capture]`, error);
  }

  try {
    await posthog.shutdown();
  } catch (error) {
    console.error(`[posthog/${event}/shutdown]`, error);
  }
}
