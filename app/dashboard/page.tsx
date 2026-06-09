import { SignOutButton } from "@/components/auth/SignOutButton";

export default function DashboardPage(): React.ReactNode {
  return (
    <main className="min-h-screen bg-background px-8 py-12">
      <div className="mx-auto max-w-[1440px] rounded-xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-text-primary">Dashboard</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Your dashboard will be built in Phase 5.
        </p>
        <div className="mt-6">
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
