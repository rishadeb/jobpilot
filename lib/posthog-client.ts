"use client";

import posthog from "posthog-js";

import type {
  PostHogEventName,
  PostHogEventProperties,
} from "@/lib/posthog-events";

const STORED_USER_ID_KEY = "jobpilot_posthog_user_id";

function getPostHogKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_POSTHOG_KEY ??
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
  );
}

export function initializePostHog(): void {
  const key = getPostHogKey();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!key || !host || posthog.__loaded) {
    return;
  }

  posthog.init(key, {
    api_host: host,
    autocapture: false,
    capture_exceptions: false,
    capture_pageleave: false,
    capture_pageview: false,
    disable_session_recording: true,
    person_profiles: "identified_only",
  });
}

export function capturePostHogEvent<EventName extends PostHogEventName>(
  event: EventName,
  properties: PostHogEventProperties[EventName],
): void {
  if (!posthog.__loaded) {
    return;
  }

  posthog.capture(event, properties);
}

export function identifyPostHogUser(userId: string): void {
  if (!posthog.__loaded || posthog.get_distinct_id() === userId) {
    return;
  }

  posthog.identify(userId);
}

export function resetPostHogUser(): void {
  if (posthog.__loaded) {
    posthog.reset();
  }

  window.localStorage.removeItem(STORED_USER_ID_KEY);
}

export function storePostHogUserId(userId: string): void {
  window.localStorage.setItem(STORED_USER_ID_KEY, userId);
}

export function getStoredPostHogUserId(): string | null {
  return window.localStorage.getItem(STORED_USER_ID_KEY);
}
