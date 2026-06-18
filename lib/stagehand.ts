import { Stagehand } from "@browserbasehq/stagehand";

import { getBrowserbaseConfig } from "@/lib/browserbase";

const stagehandModelName = "google/gemini-2.5-flash-lite";

function geminiApiKey(): string {
  const apiKey = process.env.GEMINI_KEY;

  if (!apiKey) {
    throw new Error("Gemini is not configured.");
  }

  return apiKey;
}

export function createCompanyResearchStagehand(
  browserbaseSessionId: string,
): Stagehand {
  const browserbase = getBrowserbaseConfig();

  return new Stagehand({
    env: "BROWSERBASE",
    apiKey: browserbase.apiKey,
    projectId: browserbase.projectId,
    browserbaseSessionID: browserbaseSessionId,
    disableAPI: true,
    disablePino: true,
    model: {
      apiKey: geminiApiKey(),
      modelName: stagehandModelName,
    },
    verbose: 0,
  });
}
