import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create an Applivo account to upload your resume, score matching internships and jobs, and automate applications in Chrome.",
  alternates: { canonical: "/register" },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
