import type { AdzunaCountry, AdzunaJob } from "@/types/jobs";

const countryPatterns: Array<{
  country: AdzunaCountry;
  pattern: RegExp;
}> = [
  {
    country: "gb",
    pattern:
      /\b(united kingdom|uk|great britain|england|scotland|wales|northern ireland|london|manchester|birmingham|edinburgh|glasgow|bristol|leeds|liverpool)\b/i,
  },
  {
    country: "ca",
    pattern:
      /\b(canada|canadian|toronto|vancouver|montreal|ottawa|calgary|edmonton|quebec)\b/i,
  },
  {
    country: "au",
    pattern:
      /\b(australia|australian|sydney|melbourne|brisbane|perth|adelaide|canberra)\b/i,
  },
  {
    country: "us",
    pattern:
      /\b(united states|usa|u\.s\.a\.|u\.s\.|new york|san francisco|los angeles|seattle|austin|chicago|boston|denver|atlanta|washington dc)\b/i,
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function nestedDisplayName(value: unknown): string {
  return isRecord(value) ? stringValue(value.display_name) : "";
}

function normalizeAdzunaJob(value: unknown): AdzunaJob | null {
  if (!isRecord(value)) {
    return null;
  }

  const id =
    typeof value.id === "number"
      ? String(value.id)
      : stringValue(value.id);
  const title = stringValue(value.title);
  const company = nestedDisplayName(value.company);
  const redirectUrl = stringValue(value.redirect_url);

  if (!id || !title || !company || !redirectUrl) {
    return null;
  }

  return {
    id,
    title,
    company,
    location: nestedDisplayName(value.location),
    description: stringValue(value.description),
    redirectUrl,
    salaryMin: numberValue(value.salary_min),
    salaryMax: numberValue(value.salary_max),
    salaryIsPredicted:
      value.salary_is_predicted === 1 ||
      value.salary_is_predicted === "1",
    contractType: stringValue(value.contract_type),
    contractTime: stringValue(value.contract_time),
    createdAt: stringValue(value.created),
  };
}

export function detectAdzunaCountry(location: string): AdzunaCountry {
  const match = countryPatterns.find(({ pattern }) =>
    pattern.test(location),
  );

  return match?.country ?? "us";
}

export async function searchAdzunaJobs(
  jobTitle: string,
  location: string,
  country: AdzunaCountry,
): Promise<AdzunaJob[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error("Adzuna credentials are not configured.");
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what: jobTitle,
    category: "it-jobs",
    results_per_page: "10",
    "content-type": "application/json",
  });

  if (location) {
    params.set("where", location);
  }

  const response = await fetch(
    `https://api.adzuna.com/v1/api/jobs/${country}/search/1?${params}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error(`Adzuna search failed with status ${response.status}.`);
  }

  const body: unknown = await response.json();
  if (!isRecord(body) || !Array.isArray(body.results)) {
    throw new Error("Adzuna returned an invalid response.");
  }

  return body.results.flatMap((job) => {
    const normalized = normalizeAdzunaJob(job);
    return normalized ? [normalized] : [];
  });
}
