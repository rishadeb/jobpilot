import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { createInsforgeServer } from "@/lib/insforge-server";
import { pdfParse } from "@/lib/pdf-parse";

type ExtractResult = {
  success: boolean;
  error?: string;
  data?: {
    fullName: string;
    phone: string;
    location: string;
    currentTitle: string;
    experienceLevel: string;
    yearsExperience: number | null;
    skills: string[];
    industries: string[];
    workExperience: {
      company: string;
      title: string;
      startDate: string;
      endDate: string;
      isCurrent: boolean;
      responsibilities: string;
    }[];
    education: {
      degree: string;
      fieldOfStudy: string;
      institution: string;
      graduationYear: string;
    };
    jobTitlesSeeking: string[];
    linkedinUrl: string;
    portfolioUrl: string;
  };
};

function json(body: ExtractResult, status: number = 200): NextResponse {
  return NextResponse.json(body, { status });
}

const extractionPrompt = `You are a resume parser. Extract structured profile data from the resume text below.

Return ONLY valid JSON matching this exact shape — no markdown, no explanation:

{
  "fullName": "string — full name of the candidate",
  "phone": "string — phone number as written, or empty string",
  "location": "string — city, state/country, or empty string",
  "currentTitle": "string — most recent job title, or empty string",
  "experienceLevel": "junior | mid | senior | lead — infer from years of experience and seniority signals, or empty string if unclear",
  "yearsExperience": "number — total years of professional experience, or null",
  "skills": ["array of technical and professional skills mentioned"],
  "industries": ["array of industries the candidate has worked in, or empty array"],
  "workExperience": [
    {
      "company": "string",
      "title": "string — job title at this company",
      "startDate": "YYYY-MM format or empty string",
      "endDate": "YYYY-MM format or empty string — empty if current role",
      "isCurrent": true/false,
      "responsibilities": "string — combined key responsibilities as a paragraph"
    }
  ],
  "education": {
    "degree": "string — e.g. bachelors, masters, doctorate, certificate, high_school",
    "fieldOfStudy": "string",
    "institution": "string",
    "graduationYear": "YYYY or empty string"
  },
  "jobTitlesSeeking": ["array of job titles the candidate appears to be targeting based on their experience, or empty array"],
  "linkedinUrl": "string — any LinkedIn URL found, or empty string",
  "portfolioUrl": "string — any portfolio/GitHub URL found, or empty string"
}

Rules:
- If a field cannot be determined, use the empty/null default — do not guess.
- experienceLevel: junior (0-2 years), mid (3-5 years), senior (6-9 years), lead (10+ years). Use the most recent role's seniority if years are unclear.
- workExperience: include up to 3 most recent roles. If dates are missing, use empty strings.
- skills: extract specific technologies, frameworks, languages, tools, and professional skills. Be specific (e.g. "React" not just "frontend").
- industries: infer from companies and roles (e.g. "FinTech", "Healthcare", "E-commerce").
- jobTitlesSeeking: infer 1-3 target roles from the candidate's most recent positions and skills.

Resume text:
`;

export async function POST(): Promise<NextResponse> {
  try {
    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();
    const user = authData.user;

    if (authError || !user) {
      return json(
        { success: false, error: "Please sign in again to extract." },
        401,
      );
    }

    const { data: profile, error: profileError } = await insforge.database
      .from("profiles")
      .select("resume_pdf_key")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("[api/resume/extract/read]", profileError);
      return json(
        { success: false, error: "Could not load your resume." },
        500,
      );
    }

    const resumeKey =
      typeof profile?.resume_pdf_key === "string"
        ? profile.resume_pdf_key
        : "";

    if (!resumeKey) {
      return json(
        {
          success: false,
          error: "Upload a resume first before extracting.",
        },
        404,
      );
    }

    const { data: fileData, error: downloadError } = await insforge.storage
      .from("resumes")
      .download(resumeKey);

    if (downloadError || !fileData) {
      console.error("[api/resume/extract/download]", downloadError);
      return json(
        { success: false, error: "Could not download your resume." },
        500,
      );
    }

    const arrayBuffer = await fileData.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const pdfData = await pdfParse(buffer);
    const text = pdfData.text?.trim() ?? "";

    if (text.length < 50) {
      return json(
        {
          success: false,
          error:
            "Could not extract enough text from this PDF. Please try a different file.",
        },
        422,
      );
    }

    const apiKey = process.env.GEMINI_KEY;
    if (!apiKey) {
      console.error("[api/resume/extract] GEMINI_KEY not set");
      return json(
        { success: false, error: "AI extraction is not configured." },
        500,
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemma-4-31b-it",
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0,
      },
    });

    const result = await model.generateContent(extractionPrompt + text);
    const responseText = result.response.text().trim();

    if (!responseText) {
      console.error("[api/resume/extract/parse] Empty model response");
      return json(
        {
          success: false,
          error: "Could not parse the extracted profile data.",
        },
        500,
      );
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(responseText);
    } catch (error) {
      console.error("[api/resume/extract/parse]", error);
      return json(
        {
          success: false,
          error: "Could not parse the extracted profile data.",
        },
        500,
      );
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return json(
        {
          success: false,
          error: "Could not parse the extracted profile data.",
        },
        500,
      );
    }

    const p = parsed as Record<string, unknown>;

    return json({
      success: true,
      data: {
        fullName: typeof p.fullName === "string" ? p.fullName : "",
        phone: typeof p.phone === "string" ? p.phone : "",
        location: typeof p.location === "string" ? p.location : "",
        currentTitle:
          typeof p.currentTitle === "string" ? p.currentTitle : "",
        experienceLevel:
          typeof p.experienceLevel === "string" ? p.experienceLevel : "",
        yearsExperience:
          typeof p.yearsExperience === "number" ? p.yearsExperience : null,
        skills: Array.isArray(p.skills)
          ? p.skills.filter((s): s is string => typeof s === "string")
          : [],
        industries: Array.isArray(p.industries)
          ? p.industries.filter((i): i is string => typeof i === "string")
          : [],
        workExperience: Array.isArray(p.workExperience)
          ? p.workExperience.slice(0, 3).map((role, index) => {
              const r = role as Record<string, unknown>;
              return {
                company:
                  typeof r.company === "string" ? r.company : `Role ${index + 1}`,
                title: typeof r.title === "string" ? r.title : "",
                startDate:
                  typeof r.startDate === "string" ? r.startDate : "",
                endDate: typeof r.endDate === "string" ? r.endDate : "",
                isCurrent: r.isCurrent === true,
                responsibilities:
                  typeof r.responsibilities === "string"
                    ? r.responsibilities
                    : "",
              };
            })
          : [],
        education: (() => {
          const edu = p.education as Record<string, unknown> | undefined;
          return {
            degree:
              typeof edu?.degree === "string" ? edu.degree : "",
            fieldOfStudy:
              typeof edu?.fieldOfStudy === "string"
                ? edu.fieldOfStudy
                : "",
            institution:
              typeof edu?.institution === "string"
                ? edu.institution
                : "",
            graduationYear:
              typeof edu?.graduationYear === "string"
                ? edu.graduationYear
                : "",
          };
        })(),
        jobTitlesSeeking: Array.isArray(p.jobTitlesSeeking)
          ? p.jobTitlesSeeking.filter(
              (t): t is string => typeof t === "string",
            )
          : [],
        linkedinUrl:
          typeof p.linkedinUrl === "string" ? p.linkedinUrl : "",
        portfolioUrl:
          typeof p.portfolioUrl === "string" ? p.portfolioUrl : "",
      },
    });
  } catch (error) {
    console.error("[api/resume/extract]", error);
    return json(
      { success: false, error: "Could not extract profile from resume." },
      500,
    );
  }
}
