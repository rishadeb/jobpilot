import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { unstable_rethrow } from "next/navigation";

import { PostHogIdentity } from "@/components/analytics/PostHogIdentity";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { createInsforgeServer } from "@/lib/insforge-server";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JobPilot — Find Better-Fit Jobs",
  description:
    "Find relevant jobs, understand your match, and research companies before you apply.",
};

async function getCurrentUserId(): Promise<string | null> {
  try {
    const insforge = await createInsforgeServer();
    const { data } = await insforge.auth.getCurrentUser();
    return data.user?.id ?? null;
  } catch (error) {
    unstable_rethrow(error);
    console.error("[app/layout/getCurrentUserId]", error);
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.ReactNode> {
  const userId = await getCurrentUserId();

  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <PostHogIdentity userId={userId} />
        <AppNavbar />
        {children}
      </body>
    </html>
  );
}
