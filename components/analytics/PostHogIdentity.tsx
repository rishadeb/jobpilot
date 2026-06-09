"use client";

import { useEffect } from "react";

import {
  getStoredPostHogUserId,
  identifyPostHogUser,
  resetPostHogUser,
  storePostHogUserId,
} from "@/lib/posthog-client";

type PostHogIdentityProps = {
  userId: string | null;
};

export function PostHogIdentity({
  userId,
}: PostHogIdentityProps): React.ReactNode {
  useEffect(() => {
    const storedUserId = getStoredPostHogUserId();

    if (userId) {
      identifyPostHogUser(userId);
      storePostHogUserId(userId);
      return;
    }

    if (storedUserId) {
      resetPostHogUser();
    }
  }, [userId]);

  return null;
}
