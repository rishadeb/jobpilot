import { redirect } from "next/navigation";

import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { createInsforgeServer } from "@/lib/insforge-server";
import {
  calculateProfileCompletion,
  normalizeProfileRecord,
} from "@/lib/profile-utils";

export default async function ProfilePage(): Promise<React.ReactNode> {
  const insforge = await createInsforgeServer();
  const { data: authData, error: authError } =
    await insforge.auth.getCurrentUser();
  const user = authData.user;

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profileRecord, error: profileError } =
    await insforge.database
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

  if (profileError) {
    console.error("[app/profile]", profileError);
  }

  const profile = normalizeProfileRecord(
    profileError ? null : profileRecord,
    user.email,
    user.profile?.name,
  );
  const completion = calculateProfileCompletion(profile);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-8 sm:py-10">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6">
        <ProfileEditor
          initialProfile={profile}
          initialCompletion={completion}
        />
      </div>
    </main>
  );
}
