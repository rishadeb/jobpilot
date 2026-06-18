import Browserbase from "@browserbasehq/sdk";

const sessionTimeoutSeconds = 120;

function browserbaseApiKey(): string {
  const apiKey = process.env.BROWSERBASE_API_KEY;

  if (!apiKey) {
    throw new Error("Browserbase is not configured.");
  }

  return apiKey;
}

function browserbaseProjectId(): string {
  const projectId = process.env.BROWSERBASE_PROJECT_ID;

  if (!projectId) {
    throw new Error("Browserbase project is not configured.");
  }

  return projectId;
}

export function createBrowserbaseClient(): Browserbase {
  return new Browserbase({ apiKey: browserbaseApiKey() });
}

export async function createCompanyResearchSession(
  userId: string,
  jobId: string,
): Promise<string> {
  const client = createBrowserbaseClient();
  const session = await client.sessions.create({
    projectId: browserbaseProjectId(),
    timeout: sessionTimeoutSeconds,
    userMetadata: {
      feature: "company-research",
      jobId,
      userId,
    },
  });

  return session.id;
}

export function getBrowserbaseConfig(): {
  apiKey: string;
  projectId: string;
} {
  return {
    apiKey: browserbaseApiKey(),
    projectId: browserbaseProjectId(),
  };
}
