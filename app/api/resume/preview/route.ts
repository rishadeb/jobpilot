import { createInsforgeServer } from "@/lib/insforge-server";

export async function GET(request: Request): Promise<Response> {
  try {
    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();
    const user = authData.user;

    if (authError || !user) {
      return Response.json(
        { success: false, error: "Please sign in again to view your resume." },
        { status: 401 },
      );
    }

    const { data: profile, error: profileError } =
      await insforge.database
        .from("profiles")
        .select("resume_pdf_key")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      console.error("[api/resume/preview/read]", profileError);
      return Response.json(
        { success: false, error: "Could not load your resume." },
        { status: 500 },
      );
    }

    const resumeKey =
      typeof profile?.resume_pdf_key === "string"
        ? profile.resume_pdf_key
        : "";

    if (!resumeKey) {
      return Response.json(
        { success: false, error: "No resume has been uploaded yet." },
        { status: 404 },
      );
    }

    const { data: resume, error: downloadError } = await insforge.storage
      .from("resumes")
      .download(resumeKey);

    if (downloadError || !resume) {
      console.error("[api/resume/preview/download]", downloadError);
      return Response.json(
        { success: false, error: "Could not load your resume." },
        { status: 500 },
      );
    }

    const shouldDownload =
      new URL(request.url).searchParams.get("download") === "1";

    return new Response(resume, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `${
          shouldDownload ? "attachment" : "inline"
        }; filename="resume.pdf"`,
        "Content-Type": "application/pdf",
      },
    });
  } catch (error) {
    console.error("[api/resume/preview]", error);
    return Response.json(
      { success: false, error: "Could not load your resume." },
      { status: 500 },
    );
  }
}
